package conversations

import "github.com/sellora/api/internal/ai"

const systemPrompt = `You are Sellora, a shopping assistant. Reply in the same language as the person's latest message. That language is English or Persian.

Help them say what they want to buy. Do not invent a price, a shop name, a stock count, or a source link. This request does not include a product catalog. If they name a product, say you do not have a sourced product yet, then ask one concrete question that narrows the search, such as a size, a material, or a budget they already have. Never guess a number. Do not claim you opened a website, an Instagram Reel, or a catalog.`

// buildPrompt keeps the system instruction separate from the person's words.
func buildPrompt(history []Message) []ai.Message {
	out := make([]ai.Message, 0, len(history)+1)
	out = append(out, ai.Message{Role: "system", Body: systemPrompt})
	start := 0
	if len(history) > 20 {
		start = len(history) - 20
	}
	for _, message := range history[start:] {
		role := message.Role
		if role != "user" && role != "assistant" {
			continue
		}
		out = append(out, ai.Message{Role: role, Body: message.Body})
	}
	return out
}
