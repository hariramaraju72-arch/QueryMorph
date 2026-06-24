import { z } from 'zod';
import { DatabaseMode, SQLDialect } from './index';

export interface GenerateContractPayload {
  sql: string;
  explanation: string;
  assumptions: string[];
}

export interface ExplainContractPayload {
  summary: string;
  breakdown: Array<{ clause: string; explanation: string }>;
  resultDescription: string;
}

export interface ReviewContractPayload {
  issues: Array<{ item: string; issue: string; fix: string }>;
  bestPractices: Array<{ item: string; recommendation: string }>;
}

export interface OptimizeContractPayload {
  originalSql: string;
  optimizedSql: string;
  changes: Array<{ change: string; rationale: string; impact?: string }>;
}

export interface AIServiceOptions {
  mode: DatabaseMode;
  dialect: SQLDialect;
  schemaContext?: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
}

// Zod schemas for validation and type-safety
export const GeneratePayloadSchema = z.object({
  sql: z.string(),
  explanation: z.string(),
  assumptions: z.array(z.string()),
});

export const ExplainPayloadSchema = z.object({
  summary: z.string(),
  breakdown: z.array(
    z.object({
      clause: z.string(),
      explanation: z.string(),
    })
  ),
  resultDescription: z.string(),
});

export const ReviewPayloadSchema = z.object({
  issues: z.array(
    z.object({
      item: z.string(),
      issue: z.string(),
      fix: z.string(),
    })
  ),
  bestPractices: z.array(
    z.object({
      item: z.string(),
      recommendation: z.string(),
    })
  ),
});

export const OptimizePayloadSchema = z.object({
  originalSql: z.string(),
  optimizedSql: z.string(),
  changes: z.array(
    z.object({
      change: z.string(),
      rationale: z.string(),
      impact: z.string().optional(),
    })
  ),
});

export const ArchitectureContractSchema = z.discriminatedUnion('contractType', [
  z.object({
    contractType: z.literal('generate'),
    contractVersion: z.literal('v1'),
    payload: GeneratePayloadSchema,
  }),
  z.object({
    contractType: z.literal('explain'),
    contractVersion: z.literal('v1'),
    payload: ExplainPayloadSchema,
  }),
  z.object({
    contractType: z.literal('review'),
    contractVersion: z.literal('v1'),
    payload: ReviewPayloadSchema,
  }),
  z.object({
    contractType: z.literal('optimize'),
    contractVersion: z.literal('v1'),
    payload: OptimizePayloadSchema,
  }),
]);

export type ArchitectureContract = z.infer<typeof ArchitectureContractSchema>;
