"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/field";

const schema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "Write a note before saving.")
    .max(500, "Keep notes under 500 characters."),
});

export function NoteForm({ onSave }: { onSave: (body: string) => void }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { body: "" } });

  return (
    <form
      noValidate
      onSubmit={handleSubmit(({ body }) => {
        onSave(body);
        reset();
      })}
      className="space-y-2"
    >
      <Textarea
        aria-label="New note"
        aria-invalid={Boolean(errors.body)}
        placeholder="Add context for your team"
        {...register("body")}
      />
      {errors.body && (
        <p role="alert" className="text-danger text-xs font-semibold">
          {errors.body.message}
        </p>
      )}
      <Button type="submit" variant="primary" size="sm">
        Save note
      </Button>
    </form>
  );
}
