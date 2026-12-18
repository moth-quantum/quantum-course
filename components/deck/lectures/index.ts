import type { Lecture } from "../types"
import { qubitLecture } from "./qubit"
import { linalg1Lecture } from "./linalg1"
import { linalg2Lecture } from "./linalg2"
import { matricesLecture } from "./matrices"
import { circuitsLecture } from "./circuits"
import { repetitionLecture } from "./repetition"
import { surfaceLecture } from "./surface"
import { stabilizerLecture } from "./stabilizer"
import { deformationLecture } from "./deformation"
import { basicAlgsLecture } from "./basic-algs"
import { groverLecture } from "./grover"
import { fourierLecture } from "./fourier"
import { phaseEstimationLecture } from "./phase-estimation"
import { shorLecture } from "./shor"
import { noiseLecture } from "./noise"

export const LECTURES: Lecture[] = [
  qubitLecture,
  linalg1Lecture,
  linalg2Lecture,
  matricesLecture,
  circuitsLecture,
  basicAlgsLecture,
  groverLecture,
  fourierLecture,
  phaseEstimationLecture,
  shorLecture,
  noiseLecture,
  repetitionLecture,
  surfaceLecture,
  stabilizerLecture,
  deformationLecture,
]
