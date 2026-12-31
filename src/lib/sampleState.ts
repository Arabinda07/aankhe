/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ManualState, ModeId } from "./schemaTypes";

export const SAMPLE_PERSONAL_STATE: ManualState = {
  mode: "me",
  storageMode: "memory",
  updatedAt: new Date().toISOString(),
  onboarding: {
    recipient: "someone close",
    misunderstanding: "how I communicate",
    depth: "manual",
  },
  artifactFormat: "full",
  tone: "warmer",
  answers: {
    "M_M_01": ["space", "quiet_company"],
    "M_M_03": ["time_then_return", "reassurance"],
    "M_M_04": "recover",
    "M_M_05": "I linger nearby or send something small instead of asking directly",
    "M_M_06": "quiet as distance",
    "M_M_07": "ask_first",
    "M_M_10": "write_first",
    "M_M_11": "enough time to finish the thought",
    "M_M_12": ["check_ins", "respecting_space"],
  },
  answerNotes: {
    "M_M_10": "If I pause before replying, I am usually trying to give you a careful answer rather than pulling away.",
    "M_M_06": "Keeping this in my private copy to remind myself what tends to get misread when I am tired.",
    "M_M_11": "If I pause, it usually means I am trying to answer carefully.",
  },
  visibilityByQuestion: {
    "M_M_01": "share",
    "M_M_03": "private",
    "M_M_04": "share",
    "M_M_05": "private",
    "M_M_06": "private",
    "M_M_07": "share",
    "M_M_10": "share",
    "M_M_11": "private",
    "M_M_12": "share",
  },
};

export const SAMPLE_WORK_STATE: ManualState = {
  mode: "work",
  storageMode: "memory",
  updatedAt: new Date().toISOString(),
  onboarding: {
    recipient: "work",
    misunderstanding: "how I work best",
    depth: "manual",
  },
  artifactFormat: "full",
  tone: "professional",
  answers: {
    "W_M_01": "pre_read",
    "W_M_02": "direct_private",
    "W_M_03": "autonomy",
    "W_M_04": "clear_marker",
    "W_M_05": ["quiet", "narrow_focus"],
    "W_M_06": "prioritize",
    "W_M_07": "long_blocks",
    "W_M_10": "data",
  },
  answerNotes: {
    "W_M_01": "Even five bullet points before a meeting help me bring much sharper questions.",
    "W_M_05": "Private reminder: when deadlines stack up, I go heads-down and forget to post status updates.",
  },
  visibilityByQuestion: {
    "W_M_01": "share",
    "W_M_02": "share",
    "W_M_03": "share",
    "W_M_04": "share",
    "W_M_05": "private",
    "W_M_06": "private",
    "W_M_07": "share",
    "W_M_10": "share",
  },
};

export const SAMPLE_TALK_STATE: ManualState = {
  mode: "talk",
  storageMode: "memory",
  updatedAt: new Date().toISOString(),
  onboarding: {
    recipient: "hard conversation",
    misunderstanding: "what gets misread",
    depth: "manual",
  },
  artifactFormat: "full",
  tone: "softer",
  answers: {
    "T_M_01": "to get back on the same page before small friction turns into distance",
    "T_M_03": "we have both been short with each other this week when plans changed last minute",
    "T_M_05": "predictability and knowing we are on the same team",
    "T_M_06": "a quick heads-up before changing our evening plans",
    "T_M_07": "criticism or trying to control your schedule",
    "T_M_11": "an unhurried walk or quiet evening when neither of us is rushing",
  },
  answerNotes: {
    "T_M_06": "I care much more about the heads-up than the schedule itself.",
    "T_M_07": "Keep for my own grounding before we talk so I start gently.",
  },
  visibilityByQuestion: {
    "T_M_01": "share",
    "T_M_03": "private",
    "T_M_05": "private",
    "T_M_06": "share",
    "T_M_07": "private",
    "T_M_11": "share",
  },
};

export const SAMPLE_US_STATE: ManualState = {
  mode: "us",
  storageMode: "memory",
  updatedAt: new Date().toISOString(),
  onboarding: {
    recipient: "two of us",
    misunderstanding: "what helps us get along",
    depth: "manual",
  },
  artifactFormat: "full",
  tone: "warmer",
  answers: {
    "U_M_01": "space_then_return",
    "U_M_02": ["clear_plans", "direct_honesty", "time_to_respond"],
    "U_M_03": ["silence", "space"],
    "U_M_05": ["ask_before_assuming", "name_need"],
    "U_M_07": "saying 'let us take twenty minutes and come back'",
    "U_M_12": "talk_first",
  },
  answerNotes: {
    "U_M_01": "Stepping back for a breather always means we are coming back to finish the talk.",
    "U_M_03": "Private note for us to revisit when we are both rested.",
  },
  visibilityByQuestion: {
    "U_M_01": "share",
    "U_M_02": "share",
    "U_M_03": "private",
    "U_M_05": "share",
    "U_M_07": "private",
    "U_M_12": "share",
  },
};

export const SAMPLE_STATES_BY_MODE: Record<ModeId, ManualState> = {
  me: SAMPLE_PERSONAL_STATE,
  work: SAMPLE_WORK_STATE,
  talk: SAMPLE_TALK_STATE,
  us: SAMPLE_US_STATE,
};
