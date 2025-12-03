"use node";
import { action } from "./_generated/server";
import { v } from "convex/values";
import OpenAI from "openai";

// Initialize OpenAI client
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export const extractInvoiceData = action({
    args: { image: v.string() },
    handler: async (ctx, args) => {
        // Auth check removed as requested
        // const identity = await ctx.auth.getUserIdentity();
        // if (!identity) { throw new Error("Unauthenticated"); }

        if (!process.env.OPENAI_API_KEY) {
            throw new Error("OpenAI API key not configured");
        }

        try {
            const completion = await openai.chat.completions.create({
                model: "gpt-4o-mini",
                messages: [
                    {
                        role: "system",
                        content: `You are an invoice parser. Extract structured fields from the invoice image and generate strict JSON only with no markdown.
            Return the following structure:
            {
              "invoice_number": "string",
              "invoice_date": "YYYY-MM-DD",
              "items": [
                { "item": "string", "qty": number, "rate": number, "amount": number }
              ],
              "subtotal": number,
              "tax": number,
              "total": number
            }
            If a field is missing, use null or 0. Ensure all numbers are numbers, not strings.`
                    },
                    {
                        role: "user",
                        content: [
                            { type: "text", text: "Extract the structured data from this invoice image and return only JSON." },
                            {
                                type: "image_url",
                                image_url: {
                                    "url": args.image,
                                },
                            },
                        ],
                    }
                ],
                response_format: { type: "json_object" },
            });

            const content = completion.choices[0].message.content;
            if (!content) {
                throw new Error("No content returned from OpenAI");
            }
            return JSON.parse(content);
        } catch (error: any) {
            console.error("OpenAI extraction error:", error);
            throw new Error(`Failed to extract data: ${error.message}`);
        }
    },
});
