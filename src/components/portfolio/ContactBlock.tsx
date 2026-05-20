import { useState } from "react";
import { Mail, Phone, Send, Instagram, Twitter, Linkedin, Facebook } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { EditableText } from "./EditableText";

const schema = z.object({
  name: z.string().trim().min(1, "الاسم مطلوب").max(80),
  email: z.string().trim().email("بريد غير صالح").max(200).optional().or(z.literal("")),
  message: z.string().trim().min(1, "الرسالة مطلوبة").max(2000),
});

export function ContactBlock() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sending, setSending] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setSending(true);
    const { error } = await supabase.from("contact_messages").insert({
      name: parsed.data.name,
      email: parsed.data.email || null,
      message: parsed.data.message,
    });
    setSending(false);
    if (error) { toast.error("تعذّر إرسال الرسالة"); return; }
    toast.success("تم إرسال رسالتك، شكرًا لك!");
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="glass-strong rounded-3xl p-6 space-y-5">
        <h3 className="text-2xl font-bold gradient-text">معلومات التواصل</h3>
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-l from-violet-50 to-indigo-50 hover-lift">
          <div className="p-3 rounded-xl gradient-brand text-white"><Mail className="w-5 h-5" /></div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-violet-600">البريد الإلكتروني</p>
            <EditableText k="contact::email" defaultValue="rayyanalnabhani23@gmail.com" as="p" className="font-semibold text-violet-900 truncate" />
          </div>
        </div>
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-l from-violet-50 to-indigo-50 hover-lift">
          <div className="p-3 rounded-xl gradient-brand text-white"><Phone className="w-5 h-5" /></div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-violet-600">رقم الهاتف</p>
            <EditableText k="contact::phone" defaultValue="97550512" as="p" className="font-semibold text-violet-900" />
          </div>
        </div>
        <div className="pt-2">
          <p className="text-sm text-violet-700 mb-3 font-medium">وسائل التواصل الاجتماعي</p>
          <div className="flex gap-3">
            {[
              { Icon: Instagram, label: "Instagram", key: "ig" },
              { Icon: Twitter, label: "Twitter", key: "tw" },
              { Icon: Linkedin, label: "LinkedIn", key: "li" },
              { Icon: Facebook, label: "Facebook", key: "fb" },
            ].map(({ Icon, label, key }) => (
              <a
                key={key}
                href="#"
                aria-label={label}
                className="p-3 rounded-2xl glass hover-lift text-violet-700 hover:text-violet-900"
              ><Icon className="w-5 h-5" /></a>
            ))}
          </div>
        </div>
      </div>

      <form onSubmit={submit} className="glass-strong rounded-3xl p-6 space-y-4">
        <h3 className="text-2xl font-bold gradient-text">اترك رسالة أو تعليقًا</h3>
        <div>
          <label className="block text-sm font-medium text-violet-800 mb-1">الاسم</label>
          <input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            maxLength={80}
            className="w-full rounded-xl border border-violet-200 bg-white/80 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-violet-400"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-violet-800 mb-1">البريد الإلكتروني (اختياري)</label>
          <input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            maxLength={200}
            className="w-full rounded-xl border border-violet-200 bg-white/80 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-violet-400"
            dir="ltr"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-violet-800 mb-1">الرسالة</label>
          <textarea
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            maxLength={2000}
            rows={5}
            className="w-full rounded-xl border border-violet-200 bg-white/80 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-violet-400 resize-none"
          />
        </div>
        <button
          type="submit"
          disabled={sending}
          className="w-full py-3 rounded-xl gradient-brand text-white font-semibold shadow-lg hover:shadow-xl transition flex items-center justify-center gap-2 disabled:opacity-60"
        >
          <Send className="w-4 h-4" />
          {sending ? "جاري الإرسال..." : "إرسال الرسالة"}
        </button>
      </form>
    </div>
  );
}
