import { ICodeExplanationSlide } from "./specific/CodeExplanationSlide";
import { IListSlide } from "./specific/ListSlide";
import { IOneCodeHeaderSlide } from "./specific/OneCodeHeaderSlide";
import { IOneHeaderSlide } from "./specific/OneHeaderSlide";
import { IOneImageSlide } from "./specific/OneImageSlide";
import type {
  IDatabaseTableSlide,
  ITechnicalDiagramSlide,
} from "./specific/TeachingVisualSlides";
import { IThreeImagesSlide } from "./specific/ThreeImagesSlide";
import { ITwoCodeHeaderSlide } from "./specific/TwoCodeHeaderSlide";
import { ITwoHeaderSlide } from "./specific/TwoHeaderSlide";

/** Union of all slide-template data types. */
export type SlideTemplates =
  | IDatabaseTableSlide
  | ITechnicalDiagramSlide
  | ITwoHeaderSlide
  | ITwoCodeHeaderSlide
  | IOneHeaderSlide
  | ICodeExplanationSlide
  | IThreeImagesSlide
  | IOneImageSlide
  | IListSlide
  | IOneCodeHeaderSlide;
