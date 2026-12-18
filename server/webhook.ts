import { createHmac, timingSafeEqual } from "node:crypto"
import { z } from "zod"
import { phone, type Workspace } from "../shared/model.js"
import { timeNow } from "../shared/dates.js"
export function verify(raw: Buffer, signature: string, secret: string) {
  const expected = Buffer.from("sha256=" + createHmac("sha256", secret).update(raw).digest("hex"))
  const actual = Buffer.from(signature)
  return expected.length === actual.length && timingSafeEqual(expected, actual)
}
const inbound = z.object({
  entry: z.array(
    z.object({
      changes: z.array(
        z.object({
          value: z.object({
            metadata: z.object({ phone_number_id: z.string() }),
            messages: z
              .array(
                z.object({
                  from: z.string(),
                  id: z.string().max(250),
                  timestamp: z.string().optional(),
                  text: z.object({ body: z.string().max(8000) }).optional(),
                }),
              )
              .optional(),
          }),
        }),
      ),
    }),
  ),
})
export function receive(w: Workspace, body: unknown, number: string) {
  let added = 0
  const data = inbound.parse(body)
  for (const entry of data.entry)
    for (const { value } of entry.changes) {
      if (value.metadata.phone_number_id !== number) continue
      for (const m of value.messages ?? []) {
        const p = phone(m.from)
        const l = p && w.leads.find((l) => !l.archived && [l.phone, l.whatsapp].includes(p))
        if (!l || !m.text || w.messages.some((x) => x.id === m.id)) continue
        const stamp = new Date(Number(m.timestamp) * 1000)
        w.messages.push({
          id: m.id,
          at: timeNow(isNaN(stamp.getTime()) ? new Date() : stamp),
          lead: l.id,
          incoming: true,
          body: m.text.body,
        })
        l.revision++
        added++
      }
    }
  return added
}
