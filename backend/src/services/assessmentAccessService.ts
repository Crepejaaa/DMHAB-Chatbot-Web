import prisma from "../prismaClient";
import {
  ChatAccessResult,
  evaluateChatAccessFromResults,
} from "./assessmentParser";

export * from "./assessmentParser";

/**
 * Single authoritative gate for chat access checks.
 */
export const checkUserChatAccess = async (
  userId: number
): Promise<ChatAccessResult> => {
  const results = await prisma.testResult.findMany({
    where: { userId },
    select: {
      id: true,
      totalScore: true,
      interpretation: true,
      createdAt: true,
    },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });

  return evaluateChatAccessFromResults(results);
};
