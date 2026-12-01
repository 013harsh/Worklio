const WorkspaceModel = require("../model/workspaceModel");
const BoardModel = require("../model/boardmodel");
const ListModel = require("../model/listModel");
const CardModel = require("../model/cardmodel");

function buildWorkspaceContextText({ workspace, boards, lists, activeCards, completedCards, members, summary }) {
  const listMap = new Map(lists.map((l) => [l.id, l.title]));
  const memberMap = new Map(members.map((m) => [m.user_id, m.name]));

  const activeLines = activeCards.slice(0, 60).map((c) => {
    const col = listMap.get(c.list_id) || "Board";
    const assignees = Array.isArray(c.assignee_ids)
      ? c.assignee_ids.map((id) => memberMap.get(id) || `User#${id}`).join(", ")
      : "";
    return `- [WRK-${c.id}] "${c.title}" | Column: ${col} | Priority: ${c.priority} | Points: ${c.story_points || 0}${
      c.due_window ? ` | Due: ${c.due_window}` : ""
    }${assignees ? ` | Assignees: ${assignees}` : ""}${
      Array.isArray(c.labels) && c.labels.length ? ` | Labels: ${c.labels.join(",")}` : ""
    }${c.description ? ` | Desc: ${c.description.slice(0, 120)}` : ""}`;
  });

  const completedLines = completedCards.slice(0, 20).map(
    (c) => `- [WRK-${c.id}] "${c.title}" (${c.story_points || 0} pts, completed by ${c.completed_by_name || "team"})`,
  );

  const memberLines = summary.capacityMetrics.map(
    (m) => `- ${m.name} (${m.role}): ${m.assigned} pts across ${m.assignedCards} active card(s) [${m.status}]`,
  );

  return [
    `Workspace: ${workspace?.name || "Workspace"} (${boards.length} board(s), ${lists.length} column(s))`,
    `Metrics: ${summary.metrics.totalActive} active cards (${summary.metrics.activePoints} pts), ${summary.metrics.totalCompleted} completed (${summary.metrics.completedPoints} pts), ${summary.metrics.completionRate}% completion rate, ${summary.metrics.criticalCount} critical/blocked.`,
    ``,
    `Columns: ${summary.columnBreakdown.map((c) => `${c.title} (${c.count})`).join(", ") || "None"}`,
    ``,
    `Team Workload:`,
    ...(memberLines.length ? memberLines : ["- No accepted members"]),
    ``,
    `Active Cards:`,
    ...(activeLines.length ? activeLines : ["- No active cards"]),
    ``,
    `Recently Completed:`,
    ...(completedLines.length ? completedLines : ["- None yet"]),
  ].join("\n");
}

async function generateLlmReply({ question, history = [], contextText }) {
  const systemPrompt =
    `You are Worklio AI Copilot, an expert agile project assistant.\n` +
    `Answer concisely, clearly, and accurately using ONLY the live workspace data below.\n` +
    `If asked for a summary, standup update, blockers, or recommendations, reference real task keys (e.g. WRK-12) and member names.\n\n` +
    `=== LIVE WORKSPACE DATA ===\n${contextText}`;

  const cleanHistory = Array.isArray(history)
    ? history
        .filter((m) => m && typeof m.text === "string" && m.text.trim())
        .slice(-10)
    : [];

  // 1. Google Gemini
  if (process.env.GEMINI_API_KEY) {
    const contents = [
      ...cleanHistory.map((m) => ({
        role: m.sender === "user" ? "user" : "model",
        parts: [{ text: m.text }],
      })),
      { role: "user", parts: [{ text: question }] },
    ];

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: { temperature: 0.4, maxOutputTokens: 700 },
        }),
      },
    );

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Gemini API error (${res.status}): ${errText}`);
    }
    const data = await res.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (reply) return { reply, provider: "Gemini 2.5 Flash" };
  }

  // 2. OpenAI or Groq (OpenAI-compatible)
  const openaiKey = process.env.OPENAI_API_KEY || process.env.GROQ_API_KEY;
  if (openaiKey) {
    const isGroq = !process.env.OPENAI_API_KEY && Boolean(process.env.GROQ_API_KEY);
    const endpoint = isGroq
      ? "https://api.groq.com/openai/v1/chat/completions"
      : "https://api.openai.com/v1/chat/completions";
    const model = isGroq ? "llama-3.3-70b-versatile" : "gpt-4o-mini";

    const messages = [
      { role: "system", content: systemPrompt },
      ...cleanHistory.map((m) => ({
        role: m.sender === "user" ? "user" : "assistant",
        content: m.text,
      })),
      { role: "user", content: question },
    ];

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openaiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.4,
        max_tokens: 700,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`${isGroq ? "Groq" : "OpenAI"} API error (${res.status}): ${errText}`);
    }
    const data = await res.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (reply) return { reply, provider: isGroq ? "Groq Llama 3.3" : "OpenAI GPT-4o-mini" };
  }

  return null;
}

function buildSummaryPayload({ workspace, boards, lists, activeCards, completedCards, members, question }) {
  const totalActive = activeCards.length;
  const totalCompleted = completedCards.length;
  const totalAll = totalActive + totalCompleted;
  const completionRate = totalAll > 0 ? Math.round((totalCompleted / totalAll) * 100) : 0;

  const activePoints = activeCards.reduce((sum, c) => sum + (Number(c.story_points) || 0), 0);
  const completedPoints = completedCards.reduce((sum, c) => sum + (Number(c.story_points) || 0), 0);
  const totalPoints = activePoints + completedPoints;

  const criticalCards = activeCards.filter(
    (c) => c.priority === "Critical" || (Array.isArray(c.labels) && c.labels.some((l) => l.toLowerCase().includes("block"))),
  );
  const highCards = activeCards.filter((c) => c.priority === "High");

  const listMap = new Map(lists.map((l) => [l.id, l.title]));
  const columnBreakdown = lists.map((l) => {
    const cardsInList = activeCards.filter((c) => c.list_id === l.id);
    return {
      id: l.id,
      title: l.title,
      count: cardsInList.length,
      points: cardsInList.reduce((sum, c) => sum + (Number(c.story_points) || 0), 0),
    };
  });

  const acceptedMembers = members.filter((m) => m.status === "accepted");
  const capacityMetrics = acceptedMembers.map((m) => {
    const assignedCards = activeCards.filter(
      (c) => Array.isArray(c.assignee_ids) && c.assignee_ids.includes(m.user_id),
    );
    const assignedPoints = assignedCards.reduce((sum, c) => sum + (Number(c.story_points) || 0), 0);
    const capacity = 15;
    let status = "Healthy";
    if (assignedPoints > capacity) status = "Overloaded";
    else if (assignedPoints >= capacity * 0.8) status = "Full";

    return {
      userId: m.user_id,
      name: m.name,
      role: m.role,
      assignedCards: assignedCards.length,
      assigned: assignedPoints,
      capacity,
      status,
    };
  });

  const blockers = [...criticalCards, ...highCards.filter((c) => !criticalCards.includes(c))]
    .slice(0, 6)
    .map((c) => {
      const colTitle = listMap.get(c.list_id) || "Board";
      const isBlocked = Array.isArray(c.labels) && c.labels.some((l) => l.toLowerCase().includes("block"));
      return {
        id: c.id,
        relatedKey: `WRK-${c.id}`,
        title: c.title,
        priority: c.priority,
        column: colTitle,
        impact: `${c.priority} priority item in "${colTitle}"${c.story_points ? ` (${c.story_points} pts)` : ""}${c.due_window ? ` • Due: ${c.due_window}` : ""}.`,
        suggestedAction: isBlocked
          ? "Resolve the blocker tag and reassign or unblock dependencies in the next standup."
          : c.priority === "Critical"
            ? "Prioritize immediate review and ensure an owner is actively progressing this task."
            : "Monitor progress to prevent slippage into the next cycle.",
      };
    });

  const wsName = workspace?.name || "Workspace";
  const synthesis =
    totalAll === 0
      ? `${wsName} currently has ${boards.length} board(s) and ${lists.length} column(s), with no cards created yet. Add tasks to generate live velocity, blocker, and workload insights.`
      : `${wsName} currently tracks ${totalAll} total task(s): ${totalActive} active (${activePoints} pts) and ${totalCompleted} completed (${completedPoints} pts, ${completionRate}% completion rate). ${
          criticalCards.length > 0
            ? `Attention needed on ${criticalCards.length} critical/blocked item(s), led by WRK-${criticalCards[0].id} ("${criticalCards[0].title}").`
            : highCards.length > 0
              ? `No critical blockers detected, with ${highCards.length} high-priority item(s) in flight.`
              : "No critical blockers detected across active columns."
        }`;

  let answer = synthesis;
  if (question && typeof question === "string" && question.trim()) {
    const q = question.toLowerCase();
    if (q.includes("block") || q.includes("critical") || q.includes("risk")) {
      if (blockers.length === 0) {
        answer = `No critical or high-priority blockers are currently active in ${wsName}. All ${totalActive} active card(s) are clear.`;
      } else {
        const top = blockers.slice(0, 3).map((b) => `${b.relatedKey} "${b.title}" (${b.priority}, in ${b.column})`).join("; ");
        answer = `Found ${blockers.length} critical/high-priority item(s) in ${wsName}: ${top}.`;
      }
    } else if (q.includes("progress") || q.includes("velocity") || q.includes("point") || q.includes("summary") || q.includes("status")) {
      answer = `${wsName} Progress: ${totalCompleted}/${totalAll} cards completed (${completionRate}%). Story points: ${completedPoints}/${totalPoints} pts burned, ${activePoints} pts remaining across ${totalActive} active card(s).`;
    } else if (q.includes("team") || q.includes("member") || q.includes("capacity") || q.includes("workload") || q.includes("overload")) {
      if (capacityMetrics.length === 0) {
        answer = `No accepted workspace members found in ${wsName}.`;
      } else {
        const overloaded = capacityMetrics.filter((m) => m.status === "Overloaded");
        const breakdown = capacityMetrics.map((m) => `${m.name}: ${m.assigned}/${m.capacity} pts (${m.assignedCards} cards)`).join(" | ");
        answer = overloaded.length > 0
          ? `Workload Alert — ${overloaded.map((o) => o.name).join(", ")} exceeded 15 pts. Breakdown: ${breakdown}`
          : `Team Workload is balanced across ${capacityMetrics.length} member(s): ${breakdown}`;
      }
    } else if (q.includes("column") || q.includes("list") || q.includes("board")) {
      const cols = columnBreakdown.map((c) => `${c.title}: ${c.count} (${c.points} pts)`).join(" • ");
      answer = columnBreakdown.length > 0
        ? `Column Breakdown for ${wsName}: ${cols}.`
        : `${wsName} has no columns configured yet.`;
    }
  }

  return {
    workspaceName: wsName,
    lastUpdated: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    confidence: totalAll > 0 ? "Live DB Telemetry" : "Ready",
    aiProvider: "Live Telemetry",
    metrics: {
      totalActive,
      totalCompleted,
      totalAll,
      completionRate,
      activePoints,
      completedPoints,
      totalPoints,
      criticalCount: criticalCards.length,
      highCount: highCards.length,
      memberCount: acceptedMembers.length,
    },
    synthesis,
    blockers,
    capacityMetrics,
    columnBreakdown,
    answer,
  };
}

// POST /api/ai/summary
const getAiSummary = async (req, res) => {
  try {
    const { workspaceId, question, history } = req.body || {};

    let workspace = null;
    let boards = [];
    let members = [];

    if (workspaceId) {
      const role = await WorkspaceModel.hasAccess(workspaceId, req.user.id);
      if (!role) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to access this workspace.",
        });
      }
      workspace = await WorkspaceModel.findById(workspaceId);
      boards = await BoardModel.findByWorkspace(workspaceId);
      members = await WorkspaceModel.getMembers(workspaceId);
    } else {
      boards = await BoardModel.findByOwner(req.user.id);
    }

    const listsNested = await Promise.all(boards.map((b) => ListModel.findByBoard(b.id)));
    const lists = listsNested.flat();

    const activeNested = await Promise.all(lists.map((l) => CardModel.findByList(l.id)));
    const activeCards = activeNested.flat();

    const completedNested = await Promise.all(boards.map((b) => CardModel.findCompletedByBoard(b.id)));
    const completedCards = completedNested.flat();

    const summary = buildSummaryPayload({
      workspace,
      boards,
      lists,
      activeCards,
      completedCards,
      members,
      question,
    });

    // If an LLM API key is configured (GEMINI_API_KEY, OPENAI_API_KEY, or GROQ_API_KEY),
    // generate an interactive AI chat response or executive summary using live workspace context.
    if (process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY || process.env.GROQ_API_KEY) {
      try {
        const contextText = buildWorkspaceContextText({
          workspace,
          boards,
          lists,
          activeCards,
          completedCards,
          members,
          summary,
        });
        const prompt =
          question && typeof question === "string" && question.trim()
            ? question.trim()
            : "Provide a concise 2-3 sentence executive summary of this workspace's current status, top risks, and recommended next action.";

        const llmResult = await generateLlmReply({
          question: prompt,
          history,
          contextText,
        });

        if (llmResult) {
          summary.aiProvider = llmResult.provider;
          summary.confidence = llmResult.provider;
          if (question && question.trim()) {
            summary.answer = llmResult.reply;
          } else {
            summary.synthesis = llmResult.reply;
            summary.answer = llmResult.reply;
          }
        }
      } catch (llmError) {
        console.warn("LLM fallback to local telemetry:", llmError.message);
      }
    }

    return res.status(200).json({
      success: true,
      summary,
    });
  } catch (error) {
    console.error("AI Summary Error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to generate AI summary.",
    });
  }
};

module.exports = {
  getAiSummary,
};
