"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Bell,
  Database,
  Download,
  Palette,
  RotateCcw,
  Upload,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { avatarPresets } from "@/lib/avatars";
import { formatDate } from "@/lib/format";
import { memberById, titles } from "@/lib/fixtures";
import { useDemo } from "@/components/demo-provider";
import { useToast } from "@/components/sakuga/toast";
import { MotifMark } from "@/components/poster-art";
import {
  SakugaButton,
  SakugaInput,
  SakugaProgress,
  SakugaRadio,
  SakugaSecondaryButton,
  SakugaSlider,
  SakugaTabs,
  SakugaToggle,
  type SakugaButtonHandle,
} from "@/components/sakuga/controls";
import { MemberAvatar, PageHeader, SectionHeader } from "@/components/ui-kit";

function PrefRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-5 border-b border-line py-4 last:border-b-0">
      <div>
        <p className="text-[12px] font-medium">{title}</p>
        <p className="mt-0.5 max-w-md text-[10.5px] leading-relaxed text-faint">{description}</p>
      </div>
      <SakugaToggle checked={checked} onChange={onChange} label={title} />
    </div>
  );
}

export function SettingsView() {
  const { state, currentMemberId, updateProfile, updateSettings, updateNotificationPrefs, resetDemo } =
    useDemo();
  const toast = useToast();
  const member = memberById[currentMemberId];
  const saveButton = useRef<SakugaButtonHandle>(null);
  const [tab, setTab] = useState("account");

  const [name, setName] = useState(state.profile.displayName);
  const [email, setEmail] = useState(state.profile.email);
  const [bio, setBio] = useState(state.profile.bio);
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    /* Hydrate the editable draft from persisted demo state after mount. */
    /* eslint-disable react-hooks/set-state-in-effect */
    setName(state.profile.displayName);
    setEmail(state.profile.email);
    setBio(state.profile.bio);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [state.profile.displayName, state.profile.email, state.profile.bio]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    /* eslint-disable react-hooks/set-state-in-effect */
    setReduceMotion(query.matches);
    /* eslint-enable react-hooks/set-state-in-effect */
    const onChange = () => setReduceMotion(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  function saveProfile() {
    updateProfile({
      displayName: name.trim() || member.name,
      bio: bio.trim(),
    });
    saveButton.current?.done();
    toast("Profile saved.");
  }

  function choosePreset(id: string) {
    updateProfile({ avatarPreset: id, avatarDataUrl: null });
    toast("Built-in avatar selected.");
  }

  function uploadAvatar() {
    toast("Custom uploads are pending until Cloudflare R2 is enabled. Preset avatars work now.");
  }

  async function toggleBrowserPush(next: boolean) {
    if (!next) {
      updateNotificationPrefs({ browserPush: false });
      toast("Browser notifications turned off in the app.");
      return;
    }
    updateNotificationPrefs({ browserPush: false });
    toast("Server-side Web Push is not configured yet. In-app notifications are still recorded in D1.");
  }

  function sendTestNotification() {
    toast("Test push is pending until VAPID keys and a push service worker are configured.");
  }

  async function exportLibrary() {
    if (exporting) return;
    setExporting(true);
    setExportProgress(0.08);
    const payload = {
      app: "CineVerseX",
      exportedAt: new Date().toISOString(),
      note: "Server-backed CineVerseX state exported for this member.",
      profile: state.profile,
      settings: state.settings,
      members: state.members,
      episodes: state.episodes,
      reviews: state.reviews,
      activity: state.activity,
      polls: state.polls,
      collections: state.collections,
      recommendations: state.recommendations,
      notifications: state.notifications,
      catalogue: titles.map((title) => ({ id: title.id, title: title.title, year: title.year, kind: title.kind })),
    };

    for (const step of [0.28, 0.54, 0.78, 1]) {
      await new Promise((resolve) => setTimeout(resolve, 180));
      setExportProgress(step);
    }

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `cineversex-library-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setExporting(false);
    toast("Library exported as JSON.");
  }

  return (
    <div>
      <PageHeader
        eyebrow="Settings"
        title={
          <>
            Tune the <span className="editorial text-accent">room.</span>
          </>
        }
        description="Profile, notifications, the look of the shelf and what leaves this browser."
        actions={
          <span className="chip">
            <span className="pill-dot" />
            Better Auth session · server-backed
          </span>
        }
      />

      <div className="mt-6">
        <SakugaTabs
          label="Settings sections"
          items={[
            { value: "account", label: "Account" },
            { value: "notifications", label: "Notifications" },
            { value: "appearance", label: "Appearance" },
            { value: "data", label: "Data" },
          ]}
          selected={tab === "account" ? 0 : tab === "notifications" ? 1 : tab === "appearance" ? 2 : 3}
          onSelect={(_, value) => setTab(value)}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_296px]">
        <div className="min-w-0 space-y-4">
          {tab === "account" && (
            <>
              <div className="card p-5">
                <SectionHeader title="Profile image" description="Built-in avatars are stored in your profile. Custom uploads require Cloudflare R2." className="mb-4" />
                <div className="flex flex-wrap items-center gap-5">
                  <MemberAvatar
                    member={member}
                    size="xl"
                    src={state.profile.avatarDataUrl}
                    className="ring-4 ring-canvas"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={uploadAvatar}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-3 py-2 text-[10.5px] font-medium text-muted hover:text-ink"
                      >
                        <Upload className="size-3.5" />
                        Upload image
                      </button>
                    </div>
                    <p className="mt-2 text-[9.5px] text-faint">
                      R2 is not enabled yet, so custom uploads are disabled. Choose a built-in avatar below.
                    </p>
                  </div>
                </div>

                <div className="mt-5 border-t border-line pt-4">
                  <p className="mb-2.5 text-[10px] uppercase tracking-[0.14em] text-faint">
                    Built-in avatars
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {avatarPresets.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => choosePreset(preset.id)}
                        aria-label={`${preset.label} avatar`}
                        aria-pressed={state.profile.avatarPreset === preset.id}
                        className={cn(
                          "relative size-11 overflow-hidden rounded-full border-2 transition-transform hover:scale-105",
                          state.profile.avatarPreset === preset.id
                            ? "border-accent"
                            : "border-line-strong",
                        )}
                        style={{ backgroundColor: preset.artwork.bg, color: preset.artwork.fg }}
                      >
                        <MotifMark artwork={preset.artwork} className="opacity-50" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="card p-5">
                <SectionHeader title="Identity" description="Only the group can see this." className="mb-4" />
                <div className="space-y-4">
                  <div>
                    <span className="mb-2 block text-[10.5px] font-medium text-muted">Display name</span>
                    <SakugaInput
                      value={name}
                      onValueChange={setName}
                      label="Display name"
                      placeholder="Your name"
                      className="sk-input"
                    />
                  </div>
                  <div>
                    <span className="mb-2 block text-[10.5px] font-medium text-muted">Email</span>
                    <SakugaInput
                      value={email}
                      onValueChange={setEmail}
                      label="Email address"
                      type="email"
                      disabled
                      className="sk-input"
                    />
                    <p className="mt-1 text-[9.5px] text-faint">Email changes require a separate owner-approved recovery flow.</p>
                  </div>
                  <label className="block">
                    <span className="mb-2 block text-[10.5px] font-medium text-muted">Bio</span>
                    <textarea
                      value={bio}
                      onChange={(event) => setBio(event.target.value)}
                      className="field min-h-[86px] resize-y"
                      maxLength={240}
                    />
                  </label>
                </div>

                <div className="mt-5 border-t border-line pt-4">
                  <p className="mb-2 text-[10.5px] font-medium text-muted">Profile visibility</p>
                  <SakugaRadio
                    label="Who can see your profile"
                    value={state.settings.visibility}
                    onChange={(value) =>
                      updateSettings({ visibility: value as "group" | "members" | "private" })
                    }
                    options={[
                      { value: "group", label: "Everyone in the group" },
                      { value: "members", label: "Members only, no derived stats" },
                      { value: "private", label: "Only me" },
                    ]}
                  />
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                  <SakugaButton ref={saveButton} className="sk-btn" onPress={saveProfile}>
                    Save changes
                  </SakugaButton>
                  <SakugaSecondaryButton
                    className="sk-btn"
                    onPress={() => {
                      setName(state.profile.displayName);
                      setEmail(state.profile.email);
                      setBio(state.profile.bio);
                      toast("Unsaved edits cleared.");
                    }}
                  >
                    Reset fields
                  </SakugaSecondaryButton>
                </div>
              </div>
            </>
          )}

          {tab === "notifications" && (
            <div className="card p-5">
              <SectionHeader
                title="Notification preferences"
                description="Choose what the group can interrupt you for."
                className="mb-2"
              />
              <PrefRow
                title="Group activity"
                description="Watched titles, ratings and library additions from other group members."
                checked={state.settings.notificationPrefs.activity}
                onChange={(value) => updateNotificationPrefs({ activity: value })}
              />
              <PrefRow
                title="Reviews and replies"
                description="When someone writes a review on a title you follow."
                checked={state.settings.notificationPrefs.reviews}
                onChange={(value) => updateNotificationPrefs({ reviews: value })}
              />
              <PrefRow
                title="Recommendations"
                description="Direct title recommendations sent to you by a friend."
                checked={state.settings.notificationPrefs.recommendations}
                onChange={(value) => updateNotificationPrefs({ recommendations: value })}
              />
              <PrefRow
                title="Movie-night polls"
                description="A poll opening, a vote landing, or the result being decided."
                checked={state.settings.notificationPrefs.polls}
                onChange={(value) => updateNotificationPrefs({ polls: value })}
              />

              <div className="mt-5 rounded-xl border border-line bg-panel-2 p-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[12px] font-medium">Browser push</p>
                    <p className="mt-0.5 max-w-md text-[10.5px] leading-relaxed text-faint">
                      Uses in-app notifications stored in D1. Server-side Web Push is pending until VAPID
                      keys and a push service worker are configured.
                    </p>
                  </div>
                  <SakugaToggle
                    checked={state.settings.notificationPrefs.browserPush}
                    onChange={(value) => void toggleBrowserPush(value)}
                    label="Browser push notifications"
                  />
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={sendTestNotification}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong px-3 py-2 text-[10px] font-medium text-muted hover:text-ink"
                  >
                    <Bell className="size-3.5" />
                    Send a test notification
                  </button>
                  <span className="text-[9.5px] text-faint">
                    Push pending · in-app notifications are live
                  </span>
                </div>
              </div>
            </div>
          )}

          {tab === "appearance" && (
            <>
              <div className="card p-5">
                <SectionHeader title="Accent" description="Applies to the interface and the Sakuga controls immediately." className="mb-4" />
                <SakugaRadio
                  label="Accent colour"
                  value={state.settings.accent}
                  onChange={(value) => updateSettings({ accent: value as "pink" | "lilac" | "ember" })}
                  options={[
                    { value: "pink", label: "Rose — the default" },
                    { value: "lilac", label: "Lilac — cooler" },
                    { value: "ember", label: "Ember — warmer" },
                  ]}
                />
                <div className="mt-4 flex items-center gap-2">
                  {[
                    { id: "pink", color: "#ff5fa8" },
                    { id: "lilac", color: "#b8b3ff" },
                    { id: "ember", color: "#ff8a5b" },
                  ].map((swatch) => (
                    <span
                      key={swatch.id}
                      className="h-1.5 flex-1 rounded-full"
                      style={{
                        background: swatch.color,
                        opacity: state.settings.accent === swatch.id ? 1 : 0.2,
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="card p-5">
                <SectionHeader title="Shelf layout" description="How dense the poster grids feel on a wide screen." className="mb-4" />
                <div className="mb-5 flex items-baseline justify-between">
                  <span className="text-[11px] text-muted">Cards per row</span>
                  <span className="tabular text-[12px]">{state.settings.density}</span>
                </div>
                <div className="sakuga-field">
                  <SakugaSlider
                    value={state.settings.density}
                    min={3}
                    max={6}
                    step={1}
                    unit=" cols"
                    label="Poster grid density"
                    onChange={(value) => updateSettings({ density: value })}
                  />
                </div>
                <div className="mt-5 flex items-center justify-between gap-4 border-t border-line pt-4">
                  <div>
                    <p className="text-[12px] font-medium">Poster artwork</p>
                    <p className="mt-0.5 text-[10.5px] text-faint">
                      Turn off for a plain typographic shelf.
                    </p>
                  </div>
                  <SakugaToggle
                    checked={state.settings.artwork}
                    onChange={(value) => updateSettings({ artwork: value })}
                    label="Show poster artwork"
                  />
                </div>
              </div>

              <div className="card p-5">
                <SectionHeader title="Motion" className="mb-3" />
                <div
                  className={cn(
                    "rounded-lg border px-3 py-2.5 text-[10.5px]",
                    reduceMotion
                      ? "border-success/25 bg-success/10 text-success"
                      : "border-line bg-panel-2 text-muted",
                  )}
                >
                  {reduceMotion
                    ? "Your system asks for reduced motion. Sakuga effects are already dropped and CSS motion is shortened."
                    : "Your system has not requested reduced motion. Sakuga effects play in full; the OS setting is always respected."}
                </div>
                <p className="mt-3 text-[9.5px] leading-relaxed text-faint">
                  There is no in-app override for motion because the operating system preference is
                  the source of truth for accessibility.
                </p>
              </div>
            </>
          )}

          {tab === "data" && (
            <>
              <div className="card p-5">
                <SectionHeader
                  title="Export the library"
                  description="A real JSON file containing your profile, ratings, reviews and collections."
                  className="mb-4"
                />
                <SakugaButton className="sk-btn" onPress={() => void exportLibrary()}>
                  <span className="inline-flex items-center gap-1.5">
                    <Download className="size-4" />
                    Export as JSON
                  </span>
                </SakugaButton>
                {exporting && (
                  <div className="mt-4">
                    <SakugaProgress value={exportProgress} label="Preparing library export" />
                  </div>
                )}
                <p className="mt-3 text-[9.5px] text-faint">
                  {titleCount()} catalogue records and your current server snapshot, written in this browser.
                </p>
              </div>

              <div className="card p-5">
                <SectionHeader title="Refresh from D1" description="Reloads the current server snapshot. It does not delete any data." className="mb-4" />
                <SakugaSecondaryButton
                  className="sk-btn"
                  onPress={() => {
                    resetDemo();
                    toast("Refreshing from Cloudflare D1.");
                  }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <RotateCcw className="size-3.5" />
                    Refresh library
                  </span>
                </SakugaSecondaryButton>
              </div>

              <div className="card p-5">
                <SectionHeader title="Backend status" description="What is real and what still needs the Cloudflare layer." className="mb-3" />
                <ul className="divide-y divide-line">
                  {[
                    ["Accounts and invitations", "Better Auth + D1", "Connected"],
                    ["TMDB metadata sync", "Server route, key in env", "Connected"],
                    ["OMDb / IMDb ratings", "Server route, key in env", "Connected"],
                    ["Avatar storage", "R2 bucket + signed upload", "Pending"],
                    ["Web push subscriptions", "Service worker + D1", "Pending"],
                    ["Activity and polls", "D1 tables + realtime", "Connected"],
                  ].map(([label, note, status]) => (
                    <li key={label} className="flex items-center justify-between gap-3 py-2.5">
                      <div>
                        <p className="text-[11px] text-muted">{label}</p>
                        <p className="text-[9px] text-faint">{note}</p>
                      </div>
                      <span className="chip">{status}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>

        <aside className="space-y-4">
          <div className="card p-5">
            <p className="eyebrow">Your account</p>
            <div className="mt-3 flex items-center gap-3">
              <MemberAvatar member={member} size="lg" src={state.profile.avatarDataUrl} />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium">{name || member.name}</p>
                <p className="truncate text-[10px] text-faint">{email || "no email"}</p>
                <p className="mt-0.5 text-[9px] text-faint">
                  {member.role} · joined {formatDate(member.joinedAt)}
                </p>
              </div>
            </div>
            <div className="mt-4 border-t border-line pt-3">
              <p className="text-[9.5px] leading-relaxed text-faint">
                This is the account the preview uses. Registration is demo-only; real sessions
                arrive with the Cloudflare authentication phase.
              </p>
            </div>
          </div>

          <div className="card p-5">
            <p className="eyebrow">Session</p>
            <div className="mt-3 flex flex-col gap-2 text-[10.5px]">
              <span className="flex items-center justify-between">
                <span className="text-faint">Storage</span>
                <span className="text-muted">This browser</span>
              </span>
              <span className="flex items-center justify-between">
                <span className="text-faint">Group</span>
                <span className="text-muted">1 private · 3 members</span>
              </span>
              <span className="flex items-center justify-between">
                <span className="text-faint">Theme</span>
                <span className="text-muted">Cinema dark</span>
              </span>
            </div>
            <Link
              href="/login"
              className="mt-4 inline-flex items-center gap-1.5 border-t border-line pt-3 text-[10.5px] text-faint hover:text-ink"
            >
              Back to sign-in
            </Link>
          </div>

          <div className="rounded-xl border border-dashed border-line-strong p-4">
            <p className="flex items-center gap-1.5 text-[10px] font-medium text-muted">
              <Database className="size-3.5" />
              Development fixtures
            </p>
            <p className="mt-2 text-[9.5px] leading-relaxed text-faint">
              Ratings, reviews and the catalogue are sample data. No TMDB or OMDb key is used in
              the browser.
            </p>
            <div className="mt-3 flex items-center gap-2 text-[9px] text-faint">
              <Palette className="size-3" />
              <User className="size-3" />
              <Bell className="size-3" />
              <span>Profile, appearance and notification state persist locally.</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function titleCount(): number {
  return titles.length;
}
