import Ajv, { ErrorObject } from "ajv";
import addFormats from "ajv-formats";

export const outputSchema = {
  type: "object",
  properties: {
    calendar_entries: {
      type: "array",
      items: {
        type: "object",
        properties: {
          date: { type: "string" },
          start_time: { type: "string", nullable: true },
          end_time: { type: "string", nullable: true },
          title: { type: "string" },
          location: { type: "string", nullable: true },
          notes: { type: "string", nullable: true }
        },
        required: ["date", "title"],
        additionalProperties: true
      }
    },
    tasks: {
      type: "array",
      items: {
        type: "object",
        properties: {
          from: { type: "string", nullable: true },
          to: { type: "string", nullable: true },
          task: { type: "string" },
          link: { type: "string", nullable: true }
        },
        required: ["task"],
        additionalProperties: true
      }
    },
    fyi_notes: {
      type: "array",
      items: { type: "string" }
    },
    items_to_buy: {
      type: "array",
      items: {
        type: "object",
        properties: {
          item: { type: "string" },
          recommendation: {
            type: "string",
            enum: ["required", "recommended", "optional"],
            nullable: true
          },
          url: { type: "string", nullable: true }
        },
        required: ["item"],
        additionalProperties: true
      }
    }
  },
  additionalProperties: true
} as const;

export const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

export const validateOutput = ajv.compile(outputSchema);

export type ValidationError = ErrorObject<string, Record<string, unknown>, unknown>;
