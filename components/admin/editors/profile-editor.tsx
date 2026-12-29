"use client";

import type { PortfolioContent, ProfileData } from "@/lib/cms/types";
import {
  Field,
  SectionCard,
  TagListEditor,
  TextArea,
  TextInput,
} from "@/components/admin/admin-ui";

interface ProfileEditorProps {
  content: PortfolioContent;
  onChange: (next: PortfolioContent) => void;
}

export function ProfileEditor({ content, onChange }: ProfileEditorProps) {
  const updateProfile = <K extends keyof ProfileData>(
    key: K,
    value: ProfileData[K],
  ) => {
    onChange({
      ...content,
      profile: {
        ...content.profile,
        [key]: value,
      },
    });
  };

  return (
    <div className="space-y-6">
      <SectionCard
        title="Hero & Identity"
        description="Controls your navbar brand, availability indicator, AWS credential pill, hero bio statement, and footer copyright."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full Name">
            <TextInput
              value={content.profile.name}
              onChange={(v) => updateProfile("name", v)}
            />
          </Field>
          <Field label="Navbar Short Name">
            <TextInput
              value={content.profile.shortName}
              onChange={(v) => updateProfile("shortName", v)}
            />
          </Field>
          <Field label="Role Title">
            <TextInput
              value={content.profile.role}
              onChange={(v) => updateProfile("role", v)}
            />
          </Field>
          <Field label="Availability Ribbon">
            <TextInput
              value={content.profile.availability}
              onChange={(v) => updateProfile("availability", v)}
            />
          </Field>
          <Field label="Certification Badge (Hero Top-Right)">
            <TextInput
              value={content.profile.certificationShort}
              onChange={(v) => updateProfile("certificationShort", v)}
            />
          </Field>
          <Field label="Location">
            <TextInput
              value={content.profile.location}
              onChange={(v) => updateProfile("location", v)}
            />
          </Field>
        </div>

        <div className="mt-5">
          <Field label="Hero Supporting Bio">
            <TextArea
              rows={3}
              value={content.profile.headlineSupport}
              onChange={(v) => updateProfile("headlineSupport", v)}
            />
          </Field>
        </div>
      </SectionCard>

      <SectionCard
        title="Contact & Social Links"
        description="Shown in the Hero metadata bar and Contact footer."
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Email Address">
            <TextInput
              type="email"
              value={content.profile.email}
              onChange={(v) => updateProfile("email", v)}
            />
          </Field>
          <Field label="Phone Number">
            <TextInput
              value={content.profile.phone}
              onChange={(v) => updateProfile("phone", v)}
            />
          </Field>
          <Field label="GitHub URL">
            <TextInput
              type="url"
              value={content.profile.github}
              onChange={(v) => updateProfile("github", v)}
            />
          </Field>
          <Field label="LinkedIn URL">
            <TextInput
              type="url"
              value={content.profile.linkedin}
              onChange={(v) => updateProfile("linkedin", v)}
            />
          </Field>
        </div>
      </SectionCard>

      <SectionCard
        title="Kinetic Marquee Ribbons"
        description="Dual scrolling ticker tracks displayed right below the Hero section."
      >
        <div className="space-y-6">
          <TagListEditor
            label="Top Track (Display Font)"
            items={content.marqueeItemsTop}
            onChange={(items) =>
              onChange({ ...content, marqueeItemsTop: items })
            }
            placeholder="e.g. CLOUD ARCHITECTURE"
          />
          <TagListEditor
            label="Bottom Track (Italic Serif)"
            items={content.marqueeItemsBottom}
            onChange={(items) =>
              onChange({ ...content, marqueeItemsBottom: items })
            }
            placeholder="e.g. NODE.JS & FASTIFY"
          />
        </div>
      </SectionCard>
    </div>
  );
}
