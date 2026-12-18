"use client";
import { Draft } from "@/lib/parser";
import { branches, modes, categories, eligibilities } from "@/lib/types";
import {
  DateField,
  Input,
  Textarea,
  Label,
  Button,
  Toggle,
  Pick,
  Tags,
} from "./ui";
import { Checkbox } from "./ui/checkbox";
import { toast } from "sonner";
export function Editor({
  draft: d,
  set,
  submit,
  label,
  pin,
}: {
  draft: Draft;
  set: (v: Draft) => void;
  submit: (v: Draft) => void;
  label: string;
  pin: boolean;
}) {
  const patch = (values: Partial<Draft>) => set({ ...d, ...values });
  return (
    <form
      className="flex min-w-0 flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (
          !d.branches.length ||
          !d.title.trim() ||
          !d.club.trim() ||
          !d.venue.trim()
        )
          return toast.error(
            "Complete the required fields and select eligible branches",
          );
        if (d.deadline >= d.date)
          return toast.error("Deadline must precede event");
        submit({
          ...d,
          pinned: pin && d.pinned,
          date: new Date(d.date).toISOString(),
          deadline: new Date(d.deadline).toISOString(),
        });
      }}
    >
      {(
        [
          ["title", "Title"],
          ["club", "Organiser"],
          ["venue", "Venue"],
          ["logistics", "Reporting gate / commute"],
          ["registration", "Registration URL"],
        ] as const
      ).map(([key, title]) => (
        <Label
          className="flex min-w-0 flex-col items-stretch gap-2 font-medium"
          key={key}
        >
          {title}
          <Input
            type={key === "registration" ? "url" : "text"}
            pattern={key === "registration" ? "https?://.+" : undefined}
            required={["title", "club", "venue"].includes(key)}
            value={d[key]}
            onChange={(e) => patch({ [key]: e.target.value })}
          />
        </Label>
      ))}
      <div className="flex flex-wrap items-center gap-2.5">
        <Pick
          label="Category"
          value={d.category}
          options={categories}
          onChange={(category) => patch({ category })}
        />
        <Pick
          label="Mode"
          value={d.mode}
          options={modes}
          onChange={(mode) => patch({ mode })}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        {eligibilities.map((eligibility) => (
          <Button
            type="button"
            size="sm"
            variant={eligibility === d.eligibility ? "default" : "outline"}
            key={eligibility}
            onClick={() => patch({ eligibility })}
          >
            {eligibility}
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        {branches.map((b) => (
          <Label key={b}>
            <Checkbox
              checked={d.branches.includes(b)}
              onCheckedChange={(checked) =>
                patch({
                  branches: checked
                    ? [...d.branches, b]
                    : d.branches.filter((x) => x !== b),
                })
              }
            />
            {b}
          </Label>
        ))}
      </div>
      <DateField
        label="Event date"
        value={d.date}
        change={(date) => patch({ date })}
      />
      <DateField
        label="Registration deadline"
        value={d.deadline}
        change={(deadline) => patch({ deadline })}
      />
      <Tags values={d.tags} change={(tags) => patch({ tags })} />
      <Textarea
        required
        value={d.description}
        placeholder="Description"
        onChange={(e) => patch({ description: e.target.value })}
      />
      {pin && (
        <Toggle
          label="Priority Pin"
          checked={d.pinned}
          onChange={() => patch({ pinned: !d.pinned })}
        />
      )}
      <Button>{label}</Button>
    </form>
  );
}
