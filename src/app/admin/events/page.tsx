import Image from "next/image";
import { ActionForm } from "@/components/admin/action-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { ImageUpload } from "@/components/admin/image-upload";
import { getT } from "@/i18n/server";
import type { Dict } from "@/i18n/en";
import { requireAdminPage } from "@/lib/admin-access";
import { toDay } from "@/lib/marketing-input";
import { createClient } from "@/lib/supabase/server";
import type { StoreEvent } from "@/lib/types";
import { deleteEvent, saveEvent, setEventImage } from "./actions";

function status(a: Dict["a"], e: StoreEvent, now: string) {
  if (!e.is_active) return a.eventHidden;
  if (new Date(e.starts_at).toISOString() > now) return a.eventScheduled;
  if (e.ends_at && new Date(e.ends_at).toISOString() < now) return a.eventEnded;
  return a.eventLive;
}

function EventFields({ a, event }: { a: Dict["a"]; event?: StoreEvent }) {
  return (
    <>
      <label>
        {a.fTitleEn}
        <input name="title_en" required maxLength={120} defaultValue={event?.title_en} className="field" />
      </label>
      <label>
        {a.fTitleFr}
        <input name="title_fr" maxLength={120} defaultValue={event?.title_fr ?? ""} className="field" />
      </label>
      <label>
        {a.fTitleAr}
        <input name="title_ar" maxLength={120} dir="auto" defaultValue={event?.title_ar ?? ""} className="field" />
      </label>
      <label>
        {a.fLink}
        <input name="link" placeholder="/products" defaultValue={event?.link ?? ""} className="field" />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label>
          {a.fStarts}
          <input name="starts" type="date" defaultValue={toDay(event?.starts_at)} className="field" />
        </label>
        <label>
          {a.fEnds}
          <input name="ends" type="date" defaultValue={toDay(event?.ends_at)} className="field" />
        </label>
      </div>
      <label className="flex items-center gap-2">
        <input name="is_active" type="checkbox" defaultChecked={event?.is_active ?? true} />
        {a.fShowHome}
      </label>
    </>
  );
}

export default async function EventsPage() {
  await requireAdminPage();
  const { a } = await getT();

  const db = await createClient();
  const { data, error } = await db.from("events").select("*").order("starts_at", { ascending: false });
  const events = (data ?? []) as StoreEvent[];
  const now = new Date().toISOString();

  return (
    <main className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">{a.eventsTitle}</h1>
      {error && <p role="alert" className="text-red-700">{a.eventsLoadFailed}</p>}

      <ul className="flex flex-col gap-3">
        {events.map((e) => (
          <li key={e.id} aria-label={e.title_en} className="rounded border p-4">
            <details>
              <summary className="cursor-pointer">
                <strong>{e.title_en}</strong> · {status(a, e, now)}
              </summary>
              <div className="mt-4 flex flex-col gap-4">
                {e.image_url && (
                  <span className="relative block aspect-[3/1] w-full overflow-hidden rounded border">
                    <Image src={e.image_url} alt="" fill sizes="(max-width: 768px) 100vw, 700px" className="object-cover" />
                  </span>
                )}
                <ImageUpload
                  folder={`events/${e.id}`}
                  save={setEventImage.bind(null, e.id)}
                  label={e.image_url ? a.replaceBanner : a.addBanner}
                />
                <ActionForm action={saveEvent.bind(null, e.id)} submit={a.save} className="flex flex-col gap-3">
                  <EventFields a={a} event={e} />
                </ActionForm>
                <div>
                  <DeleteButton action={deleteEvent.bind(null, e.id)} confirmText={a.deleteEventConfirm(e.title_en)}>
                    {a.delete}
                  </DeleteButton>
                </div>
              </div>
            </details>
          </li>
        ))}
      </ul>

      <section className="rounded border border-dashed p-4">
        <h2 className="mb-3 font-bold">{a.newEvent}</h2>
        <ActionForm
          action={saveEvent.bind(null, null)}
          submit={a.createEvent}
          resetOnSuccess
          className="flex flex-col gap-3"
        >
          <EventFields a={a} />
        </ActionForm>
      </section>
    </main>
  );
}
