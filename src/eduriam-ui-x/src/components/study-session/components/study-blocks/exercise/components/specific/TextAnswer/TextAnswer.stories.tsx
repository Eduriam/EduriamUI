import type { Meta, StoryObj } from "@storybook/react";
import { expect, fn } from "storybook/test";

import { ExerciseStudyBlockComponentType } from "../../ExerciseStudyBlockComponentTypes";
import { TextAnswer } from "./TextAnswer";

const meta: Meta<typeof TextAnswer> = {
  title: "x/study-session/study-blocks/exercise-components/TextAnswer",
  component: TextAnswer,
};

export default meta;
type Story = StoryObj<typeof TextAnswer>;

export const Base: Story = {
  args: {
    component: {
      type: ExerciseStudyBlockComponentType.TEXT_ANSWER,
      id: "abc",
      correctAnswer: "Hello",
      evaluationStrategy: "case_insensitive",
      variant: "short",
    },
    showAnswerState: false,
    onAnswerStateChange: fn(),
  },
  play: async ({ canvas, userEvent, args, step }) => {
    const input = canvas.getByRole("textbox") as HTMLInputElement;

    await step?.("None", async () => {
      await expect(input).toBeInTheDocument();
      await expect(args.onAnswerStateChange).toHaveBeenCalledWith(
        "NONE",
        expect.any(String),
      );
    });

    await step?.("Correct", async () => {
      await userEvent.clear(input);
      await userEvent.type(input, "hello");
      await expect(args.onAnswerStateChange).toHaveBeenLastCalledWith(
        "RIGHT",
        expect.any(String),
      );
    });

    await step?.("Incorrect", async () => {
      await userEvent.clear(input);
      await userEvent.type(input, "world");
      await expect(args.onAnswerStateChange).toHaveBeenLastCalledWith(
        "WRONG",
        expect.any(String),
      );
    });
  },
};

export const WithCharacters: Story = {
  args: {
    component: {
      type: ExerciseStudyBlockComponentType.TEXT_ANSWER,
      id: "char-1",
      correctAnswer: "c'est",
      evaluationStrategy: "case_insensitive",
      variant: "short",
      characterButtons: ["'", "á", "é"],
    },
    showAnswerState: false,
    onAnswerStateChange: fn(),
  },
  play: async ({ canvas, userEvent, args, step }) => {
    const input = canvas.getByRole("textbox") as HTMLInputElement;
    await step?.("Type with buttons", async () => {
      // click characters and complete answer
      await userEvent.type(input, "c");
      await userEvent.click(canvas.getByText("'"));
      await userEvent.type(input, "est");
      await expect(args.onAnswerStateChange).toHaveBeenLastCalledWith(
        "RIGHT",
        expect.any(String),
      );
    });
  },
};
