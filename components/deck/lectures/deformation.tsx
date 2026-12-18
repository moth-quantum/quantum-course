"use client"

import Link from "next/link"
import type { Lecture } from "../types"
import { Lead, Formula, Bullets, TwoCol, Card, Callout, Term, Tex } from "../primitives"
import { MajoranaExplorer, MajoranaLegend, splitCentre } from "@/components/qec/majorana-lattice"
import { BraidLab, LinkingLab, MinimalBraidLab } from "@/components/qec/majorana-labs"
import { AnyonBraidLab } from "@/components/qec/surface-labs"
import { HoneycombToricLab } from "@/components/qec/honeycomb-toric"
import { PlaquetteOperator } from "@/components/qec/plaquette-operator"

const B1 = "Block I · Anyons in the toric code"
const B2 = "Block II · The honeycomb code"
const B3 = "Block III · Majorana modes"
const B4 = "Block IV · Code deformation"
const B5 = "Block V · Braiding by deformation"

export const deformationLecture: Lecture = {
  id: "qec4",
  tag: "CD",
  title: "Code deformation & anyon braiding",
  subtitle:
    "From toric code anyons to the honeycomb code, then Majorana modes on the star lattice, moved and braided by measuring new checks.",
  accent: "var(--cyan)",
  group: "qec",
  wip: true,
  blocks: [
    "Topological order and anyons in the toric code",
    "Links and plaquettes on the honeycomb, and why it is the toric code",
    "The star lattice and Majorana modes at the ends of strings",
    "Code deformation: replacing stabilizers by measurement",
    "Teleporting, braiding and fusing Majoranas",
  ],
  slides: [
    {
      id: "topological",
      block: B1,
      title: "Topologically ordered states",
      subtitle: "Exotic many-body entanglement, sustained by measurement",
      content: (
        <div className="space-y-5">
          <Lead>
            The surface code&apos;s logical <Tex>{"0"}</Tex>, logical <Tex>{"1"}</Tex> and every superposition of them are
            highly entangled states: examples of <Term>topologically ordered states</Term>. Their excitations are the
            particles we meet next.
          </Lead>
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Aren't they hard to make?" tone="violet">
              <p className="text-sm text-muted-foreground">
                The syndrome measurements we make to detect errors naturally create and sustain them.
              </p>
            </Card>
            <Card title="The real challenge" tone="amber">
              <p className="text-sm text-muted-foreground">
                Building a big lattice and doing these measurements accurately enough. That&apos;s what we&apos;re working
                towards.
              </p>
            </Card>
          </div>
        </div>
      ),
    },
    {
      id: "anyons",
      block: B1,
      title: "Anyons in the surface code",
      subtitle: "A 2D universe has no boson-or-fermion rule",
      content: (
        <div className="space-y-4">
          <TwoCol
            left={
              <Formula>{"\\text{3D:}\\;\\; |\\bullet\\,\\bullet\\rangle \\xrightarrow{\\text{full loop}} |\\bullet\\,\\bullet\\rangle \\qquad \\text{2D:}\\;\\; |\\bullet\\,\\bullet\\rangle \\xrightarrow{\\text{full loop}} e^{i\\theta}|\\bullet\\,\\bullet\\rangle"}</Formula>
            }
            right={
              <p className="text-base leading-relaxed text-foreground/90">
                Defects behave like particles. Braiding a vertex particle around a plaquette applies the stabilizer{" "}
                <Tex>{"B_p"}</Tex>, so the braiding phase is its eigenvalue: <Tex>{"-1"}</Tex> if a plaquette particle sits
                inside. Neither bosons nor fermions: <Term>anyons</Term>.
              </p>
            }
          />
          <AnyonBraidLab />
        </div>
      ),
    },
    {
      id: "lattice",
      block: B2,
      title: "The honeycomb code",
      subtitle: "A qubit on every vertex, a two-qubit check on every link",
      content: (
        <TwoCol
          ratio="1fr 1.15fr"
          left={
            <div className="space-y-4">
              <Lead>
                Put a qubit on each vertex of the honeycomb. Every link is labelled <Tex>{"x"}</Tex>, <Tex>{"y"}</Tex> or{" "}
                <Tex>{"z"}</Tex>, with no two links of the same type touching. Each link carries a two-qubit{" "}
                <Term>link operator</Term>:
              </Lead>
              <Formula>{"K_l = \\sigma^\\alpha_j \\sigma^\\alpha_k, \\qquad l = (j,k) \\text{ of type } \\alpha"}</Formula>
              <p className="text-sm leading-relaxed text-muted-foreground">
                This is the lattice of Kitaev&apos;s honeycomb model. Neighbouring links anticommute, so we cannot measure
                them all at once. We pick a commuting set: the <Tex>{"z"}</Tex> links, and the plaquettes built from links.
                Try measuring a few links and watch which outcomes are random.
              </p>
              <MajoranaLegend majoranas={false} />
            </div>
          }
          right={
            <MajoranaExplorer
              lattice="honeycomb 4x4"
              tools={["measure"]}
              side={false}
              maxVh={38}
              showLog={false}
              showMajoranas={false}
            />
          }
        />
      ),
    },
    {
      id: "stabilizers",
      block: B2,
      title: "Plaquettes and strings",
      subtitle: "Two kinds of stabilizer built from links",
      content: (
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Plaquettes" tone="violet">
              <Formula>{"W_p \\sim \\prod_{l \\in \\partial p} K_l"}</Formula>
              <p className="text-sm text-muted-foreground">
                The product of the six links around a hexagon. Each qubit appears in two of them, leaving the Pauli of the
                third, outward link: <Tex>{"W_p = \\sigma^y_1 \\sigma^x_2 \\sigma^z_3 \\sigma^y_4 \\sigma^x_5 \\sigma^z_6"}</Tex>.
                It commutes with every link operator.
              </p>
            </Card>
            <Card title="Strings" tone="cyan">
              <Formula>{"S_{j,k} \\sim \\prod_{l \\in P(j,k)} K_l"}</Formula>
              <p className="text-sm text-muted-foreground">
                Pair up all vertices (a <Term>matching</Term> <Tex>{"M"}</Tex>) and take the product of links along a path
                between each pair. The simplest choice: every <Tex>{"z"}</Tex> link is a pair, a <Term>dimer</Term>.
              </p>
            </Card>
          </div>
          <Bullets
            items={[
              <>
                A string anticommutes only with links touching exactly one of its endpoints. Disjoint pairs share no
                endpoints, so all stabilizers commute.
              </>,
              <>
                <Tex>{"N"}</Tex> qubits give <Tex>{"N/2"}</Tex> plaquettes and <Tex>{"N/2"}</Tex> strings. Two relations
                among them on the torus, <Tex>{"\\prod_{b} W_p \\sim \\prod_M S_{j,k}"}</Tex> and{" "}
                <Tex>{"\\prod_{w} W_p \\sim \\prod_M S_{j,k}"}</Tex>, leave <Tex>{"N-2"}</Tex> independent generators and
                so two logical qubits.
              </>,
              <>
                The &quot;even&quot; links (on no string, or on an even number) form loops that two-colour the plaquettes{" "}
                <Term>black</Term> and <Term>white</Term>. The faint shading on the lattice shows this colouring.
              </>,
            ]}
          />
        </div>
      ),
    },
    {
      id: "honeycomb-toric",
      block: B2,
      title: "The honeycomb code is the toric code",
      subtitle: "Squash every z link to a point",
      content: (
        <div className="space-y-4">
          <Lead>
            Fix every dimer to <Tex>{"Z_jZ_k = +1"}</Tex>. The two qubits of a dimer then hold only one qubit between them.
            Squash each <Tex>{"z"}</Tex> link to a point: hexagons become squares, the white rows become vertices and the
            black rows become plaquettes of a toric code.
          </Lead>
          <div className="grid gap-4 md:grid-cols-2">
            <Card title="Each dimer is one qubit" tone="cyan">
              <Formula>{"|\\tilde 0\\rangle = |00\\rangle,\\quad |\\tilde 1\\rangle = |11\\rangle"}</Formula>
              <p className="text-sm leading-relaxed text-muted-foreground">
                <Tex>{"Z_jZ_k = +1"}</Tex> leaves a 2D subspace, which we treat as one effective qubit. Operators that keep
                us inside it become its Paulis:{" "}
                <Tex>{"\\tilde Z = Z_j = Z_k,\\; \\tilde X = X_jX_k,\\; \\tilde Y = Y_jX_k"}</Tex>. A lone{" "}
                <Tex>{"X_j"}</Tex> leaves the subspace, flipping the dimer.
              </p>
            </Card>
            <Card title="Plaquettes become four-qubit checks" tone="violet">
              <Formula>{"W_p \\;\\mapsto\\; \\pm\\, \\tilde Y_a \\tilde Y_b \\tilde Z_c \\tilde Z_d"}</Formula>
              <p className="text-sm leading-relaxed text-muted-foreground">
                A dimer lying on the hexagon contributes <Tex>{"\\sigma^y\\sigma^x = \\tilde Y"}</Tex>; a dimer poking out
                contributes <Tex>{"\\sigma^z = \\tilde Z"}</Tex>. A change of basis on alternate sites turns these into{" "}
                <Tex>{"\\tilde X^{\\otimes 4}"}</Tex> on white and <Tex>{"\\tilde Z^{\\otimes 4}"}</Tex> on black
                plaquettes: the toric code. The slider draws exactly this map.
              </p>
            </Card>
          </div>
          <HoneycombToricLab />
        </div>
      ),
    },
    {
      id: "fermions",
      block: B2,
      title: "Fermions on strings",
      subtitle: "Apply a link operator and two dimers flip",
      content: (
        <TwoCol
          ratio="1fr 1.15fr"
          left={
            <div className="space-y-4">
              <Lead>
                A string with <Tex>{"S_{j,k} = -1"}</Tex> holds an anyon <Tex>{"\\varepsilon"}</Tex>. Applying a link
                operator flips the two strings at its ends: it creates a pair, moves one, or annihilates two.
              </Lead>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Exchanging two <Tex>{"\\varepsilon"}</Tex>s around three vertices <Tex>{"i, j, k"}</Tex> uses six link
                operators that collapse to
              </p>
              <Formula>{"K_{j,k} K_{i,j} K_{j,k} K_{i,j} = -\\mathbb{1}"}</Formula>
              <Callout variant="note">
                The exchange phase is <Tex>{"-1"}</Tex>: <Tex>{"\\varepsilon"}</Tex> is a <Term>fermion</Term>, with{" "}
                <Tex>{"\\varepsilon \\times \\varepsilon = 1"}</Tex>.
              </Callout>
            </div>
          }
          right={
            <MajoranaExplorer
              lattice="honeycomb 4x4"
              tools={["apply", "fermion"]}
              side={false}
              maxVh={38}
              showMajoranas={false}
            />
          }
        />
      ),
    },
    {
      id: "plaquette-anyons",
      block: B2,
      title: "e and m on plaquettes",
      subtitle: "The same anyon model as the surface code",
      content: (
        <TwoCol
          ratio="1fr 1.15fr"
          left={
            <div className="space-y-4">
              <Lead>
                A single-qubit Pauli <Tex>{"\\sigma^\\alpha_j"}</Tex> flips the two plaquettes sharing the{" "}
                <Tex>{"\\alpha"}</Tex> link at <Tex>{"j"}</Tex>. Anyons on white plaquettes are <Tex>{"e"}</Tex>, on black
                ones <Tex>{"m"}</Tex>.
              </Lead>
              <div className="flex items-center gap-4 rounded-lg border border-border bg-card p-3">
                <PlaquetteOperator className="w-28 shrink-0" />
                <div className="min-w-0 space-y-1">
                  <Formula>{"W_p = \\sigma^z_1 \\sigma^x_2 \\sigma^y_3 \\sigma^z_4 \\sigma^x_5 \\sigma^y_6"}</Formula>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Each vertex carries the Pauli of its outward link. <Tex>{"\\sigma^\\alpha_j"}</Tex> anticommutes with{" "}
                    <Tex>{"W_p"}</Tex> exactly when <Tex>{"j"}</Tex> sits on <Tex>{"p"}</Tex> but its outward link is not{" "}
                    <Tex>{"\\alpha"}</Tex>: two plaquettes flip.
                  </p>
                </div>
              </div>
              <Bullets
                items={[
                  <>Two plaquettes of the same colour: the fermions created come in pairs and can be removed.</>,
                  <>Different colours: one fermion is always left over.</>,
                ]}
              />
              <Formula>{"e \\times e = m \\times m = \\varepsilon \\times \\varepsilon = 1, \\qquad e \\times m = \\varepsilon"}</Formula>
              <Callout variant="physics">
                This is <Tex>{"D(\\mathbb{Z}_2)"}</Tex>, the toric code anyon model, as the squashing promised. In toric code
                language, <Tex>{"\\sigma^z_j"}</Tex> is a single-qubit Pauli on the merged qubit, while{" "}
                <Tex>{"\\sigma^x_j"}</Tex> also breaks a dimer: that broken dimer is the fermion.
              </Callout>
            </div>
          }
          right={
            <MajoranaExplorer
              lattice="honeycomb 4x4"
              tools={["X", "Y", "Z", "anyon"]}
              side={false}
              maxVh={38}
              showMajoranas={false}
            />
          }
        />
      ),
    },
    {
      id: "star",
      block: B3,
      title: "Another trivalent lattice",
      subtitle: "The star lattice: same rules, new possibilities",
      content: (
        <TwoCol
          ratio="1fr 1.15fr"
          left={
            <div className="space-y-4">
              <Lead>
                Nothing in the construction needed hexagons. Any trivalent lattice whose links can be labelled{" "}
                <Tex>{"x, y, z"}</Tex> gives a <Term>matching code</Term>: links, plaquettes, and strings between paired
                vertices.
              </Lead>
              <p className="text-sm leading-relaxed text-muted-foreground">
                The star lattice replaces every vertex of the honeycomb by a triangle. Triangles mean odd loops, so
                the lattice is not bipartite, and the pairing of vertices can be rearranged freely. That freedom is what
                lets us create and move <Term>Majorana modes</Term>.
              </p>
              <Bullets
                items={[
                  <>The strings no longer have to be dimers: any perfect matching of the vertices works.</>,
                  <>The plaquettes still two-colour, and the anyons are still those of the toric code.</>,
                ]}
              />
              <MajoranaLegend />
            </div>
          }
          right={<MajoranaExplorer tools={["apply"]} side={false} maxVh={38} showLog={false} />}
        />
      ),
    },
    {
      id: "majorana",
      block: B3,
      title: "A Majorana mode on every vertex",
      subtitle: "Kitaev's mapping from qubits to Majoranas",
      content: (
        <div className="space-y-5">
          <Lead>
            Write each qubit with four Majorana operators. Three of them form a <Tex>{"\\mathbb{Z}_2"}</Tex> gauge field{" "}
            <Tex>{"u_{jk}"}</Tex>; one, <Tex>{"c_j"}</Tex>, stays on the vertex.
          </Lead>
          <div className="grid gap-4 md:grid-cols-3">
            <Card title="Links" tone="cyan">
              <Formula>{"K_l = (i c_j c_k)\\, u_{jk}"}</Formula>
              <p className="text-sm text-muted-foreground">
                <Tex>{"i c_j c_k"}</Tex> is the parity of the Dirac mode made from <Tex>{"c_j"}</Tex> and{" "}
                <Tex>{"c_k"}</Tex>.
              </p>
            </Card>
            <Card title="Strings" tone="violet">
              <Formula>{"S_{j,k} \\sim (i c_j c_k) \\prod_{P(j,k)} u"}</Formula>
              <p className="text-sm text-muted-foreground">
                Since <Tex>{"c^2 = 1"}</Tex>, everything in the middle cancels: only the endpoints remain.
              </p>
            </Card>
            <Card title="Plaquettes" tone="emerald">
              <Formula>{"W_p \\sim \\prod_{\\partial p} u"}</Formula>
              <p className="text-sm text-muted-foreground">Pure gauge field: no Majoranas at all.</p>
            </Card>
          </div>
          <Callout>
            With no plaquette anyons around, a string stabilizer is just the fermion parity of the two Majoranas at its
            ends. The stabilizer state is a pairing of all the Majoranas, each pair with a definite parity.
          </Callout>
        </div>
      ),
    },
    {
      id: "computational",
      block: B3,
      title: "Computational Majoranas",
      subtitle: "Remove a string stabilizer, and its ends become unpaired",
      content: (
        <TwoCol
          ratio="1fr 1.15fr"
          left={
            <div className="space-y-4">
              <Lead>
                Drop some string stabilizers from the code. Their endpoints are now unpaired{" "}
                <Term>computational Majoranas</Term>; the rest are <Term>background pairs</Term>.
              </Lead>
              <Card title="Counting stabilizers" tone="cyan">
                <Formula>{"k = N - \\big(\\underbrace{N - n}_{\\text{generators}} - \\underbrace{1}_{\\text{relation}}\\big) = n + 1"}</Formula>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Drop <Tex>{"n"}</Tex> of the <Tex>{"N/2"}</Tex> strings. The relation{" "}
                  <Tex>{"\\prod_M S \\sim \\prod_b W_p"}</Tex> needs every string, so it is lost; only{" "}
                  <Tex>{"\\prod_b W_p \\sim \\prod_w W_p"}</Tex> survives. From <Tex>{"k = 2"}</Tex> we go to{" "}
                  <Tex>{"k = 2 + (n-1)"}</Tex>: the <Tex>{"2n"}</Tex> Majoranas hold <Tex>{"n-1"}</Tex> new qubits.
                </p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  <Tex>{"n = 1"}</Tex> opens nothing: <Tex>{"\\prod_b W_p \\prod_{M'} S"}</Tex> still fixes the dropped
                  string. Total parity stays a stabilizer, so <Tex>{"n = 2"}</Tex> (four Majoranas) is the first new qubit.
                </p>
              </Card>
              <Card title="Anyons around a twist" tone="violet">
                <Formula>{"\\sigma^x_j\\,\\sigma^y_j\\,\\sigma^z_j = i\\,\\mathbb{1}"}</Formula>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  <Tex>{"\\sigma^\\alpha_j"}</Tex> hops an anyon across the <Tex>{"\\alpha"}</Tex> link at{" "}
                  <Tex>{"j"}</Tex>. If <Tex>{"j"}</Tex> is unpaired, no string touches it, so all three hops are clean.
                  They carry the anyon round the three plaquettes at <Tex>{"j"}</Tex>, an odd cycle that cannot be
                  two-coloured: it returns with its colour swapped, <Tex>{"e \\leftrightarrow m"}</Tex>. On a paired
                  vertex, two of the hops break the string and emit the <Tex>{"\\varepsilon"}</Tex> that does the swap.
                </p>
              </Card>
              <p className="text-sm leading-relaxed text-muted-foreground">
                These are <Term>twist defects</Term>, but we never deform the lattice: we only change which Majoranas are
                paired. Release a string, then use <Tex>{"X, Y, Z"}</Tex> on one end to walk an anyon round it.
              </p>
            </div>
          }
          right={<MajoranaExplorer tools={["release", "X", "Y", "Z", "anyon"]} side={false} maxVh={38} />}
        />
      ),
    },
    {
      id: "intro",
      block: B4,
      title: "Code deformation",
      subtitle: "The code is not fixed: we can change it as we go",
      content: (
        <div className="space-y-5">
          <Lead>
            So far a code was a fixed set of stabilizers that we measure over and over. In <Term>code deformation</Term> we
            deliberately measure a <em>new</em> operator. The stabilizer group changes, and with it the code, but the stored
            information can survive.
          </Lead>
          <div className="grid gap-4 md:grid-cols-3">
            <Card title="Move things" tone="cyan">
              <p className="text-sm text-muted-foreground">
                Drag holes, boundaries or defects around the lattice, one measurement at a time.
              </p>
            </Card>
            <Card title="Compute" tone="violet">
              <p className="text-sm text-muted-foreground">
                Moving defects around each other (braiding) performs logical gates, like lattice surgery does.
              </p>
            </Card>
            <Card title="Stay protected" tone="emerald">
              <p className="text-sm text-muted-foreground">
                Every intermediate code is still a stabilizer code, so errors can be detected throughout.
              </p>
            </Card>
          </div>
          <Callout>
            Today the defects we move are <Term>Majorana modes</Term>, and moving them around each other gives
            non-Abelian braiding, built only from two-qubit measurements on an Abelian code.
          </Callout>
        </div>
      ),
    },
    {
      id: "rule",
      block: B4,
      title: "One step of deformation",
      subtitle: "Measuring an operator that anticommutes with a stabilizer",
      content: (
        <TwoCol
          ratio="1.1fr 1fr"
          left={
            <div className="space-y-4">
              <Lead>
                Take stabilizers <Tex>{"\\langle S_1, S_2, \\ldots \\rangle"}</Tex> and measure a Pauli <Tex>{"M"}</Tex>. If{" "}
                <Tex>{"M"}</Tex> anticommutes with some of them, multiply those together until only <Tex>{"S_1"}</Tex>{" "}
                anticommutes.
              </Lead>
              <Formula>{"\\langle S_1, S_2, \\ldots \\rangle \\;\\xrightarrow{\\text{measure } M}\\; \\langle \\pm M, S_2, \\ldots \\rangle"}</Formula>
              <Bullets
                items={[
                  <>
                    The outcome <Tex>{"\\pm 1"}</Tex> is completely random.
                  </>,
                  <>
                    On <Tex>{"-1"}</Tex>, apply <Tex>{"S_1"}</Tex>. It anticommutes with <Tex>{"M"}</Tex> and commutes with
                    everything else, so it flips the outcome to <Tex>{"+1"}</Tex>.
                  </>,
                  <>
                    Logical operators that commute with <Tex>{"M"}</Tex> are untouched.
                  </>,
                ]}
              />
            </div>
          }
          right={
            <div className="space-y-4">
              <Card title="Example" tone="cyan">
                <p className="text-sm text-muted-foreground">
                  Two qubits stabilized by <Tex>{"Z_1 Z_2"}</Tex>. Measure <Tex>{"X_1 X_2"}</Tex>: it commutes, so the
                  stabilizer survives, but <Tex>{"X_1X_2"}</Tex> is a logical operator, so the measurement projects the
                  encoded qubit. Measure <Tex>{"X_1"}</Tex> instead: it anticommutes, so <Tex>{"Z_1 Z_2"}</Tex> is replaced by{" "}
                  <Tex>{"\\pm X_1"}</Tex>, and on <Tex>{"-1"}</Tex> we apply <Tex>{"Z_1 Z_2"}</Tex> to fix it.
                </p>
              </Card>
              <Callout variant="note">
                This is exactly the move we will use: measure one two-qubit link, and the pairing of qubits changes.
              </Callout>
            </div>
          }
        />
      ),
    },
    {
      id: "teleport",
      block: B5,
      title: "Teleporting a Majorana",
      subtitle: "One link measurement moves it across a background pair",
      content: (
        <TwoCol
          ratio="1fr 1.15fr"
          left={
            <div className="space-y-4">
              <Lead>
                A computational Majorana sits on vertex <Tex>{"i"}</Tex>, next to a background pair <Tex>{"(j,k)"}</Tex>.
                Measure <Tex>{"K_{i,j}"}</Tex>:
              </Lead>
              <Formula>{"S_{j,k} \\;\\xrightarrow{\\text{measure } K_{i,j}}\\; S_{i,j} = \\pm K_{i,j}"}</Formula>
              <Bullets
                items={[
                  <>
                    The background pair is now <Tex>{"(i,j)"}</Tex>, and the Majorana has jumped to <Tex>{"k"}</Tex>.
                  </>,
                  <>
                    On <Tex>{"-1"}</Tex>, a fermion sits on the new pair and on the moved Majorana. Applying{" "}
                    <Tex>{"K_{j,k}"}</Tex> removes both: the deformation fix from Block IV.
                  </>,
                ]}
              />
              <Callout variant="note">
                Turn the fix rate down and watch fermions get left behind on the trail.
              </Callout>
            </div>
          }
          right={
            <MajoranaExplorer
              tools={["majorana", "release"]}
              setup={splitCentre}
              showFix
              side={false} maxVh={38}
              showLog={false}
            />
          }
        />
      ),
    },
    {
      id: "exchange",
      block: B5,
      title: "Exchanging two Majoranas",
      subtitle: "Three teleportation runs, and the background pairs end where they started",
      content: (
        <div className="space-y-5">
          <Lead>
            To exchange Majoranas <Tex>{"j"}</Tex> and <Tex>{"j+1"}</Tex>: park <Tex>{"j"}</Tex> on a spare vertex{" "}
            <Tex>{"k"}</Tex>, move <Tex>{"j+1"}</Tex> to <Tex>{"j"}</Tex>, then move the parked one to <Tex>{"j+1"}</Tex>.
            Writing each step as a product of projectors <Tex>{"(1 + K_l)"}</Tex>:
          </Lead>
          <Formula>{"U \\propto \\prod_{l \\in O}(1+K_l) \\prod_{l \\in B}(1+K_l) \\prod_{l \\in b}(1+K_l)"}</Formula>
          <p className="text-base leading-relaxed text-foreground/90">
            Because the background is the same before and after, every term that disturbs it is projected away. Only the
            identity and the loop of blue links survive, and that loop is the parity <Tex>{"\\pi_{j,j+1}"}</Tex>:
          </p>
          <Formula>{"U = \\frac{1 + i \\pi_{j,j+1}}{\\sqrt{2}}, \\qquad U^\\dagger = \\frac{1 - i \\pi_{j,j+1}}{\\sqrt{2}} \\;\\text{(mirror image)}"}</Formula>
          <Callout>
            Up to a global phase <Tex>{"e^{i\\pi/8}"}</Tex> this is exactly the braid of two Majoranas. The code is
            Abelian, but the defects we made in it are non-Abelian.
          </Callout>
        </div>
      ),
    },
    {
      id: "braid-lab",
      block: B5,
      title: "Braiding on the lattice",
      subtitle: "Exchange the inner Majoranas of two pairs, then fuse",
      content: (
        <div className="space-y-4">
          <Lead>
            Start with two pairs, both without a fermion: <Tex>{"|{+},{+}\\rangle"}</Tex>. One exchange gives{" "}
            <Tex>{"R|{+},{+}\\rangle = (|{+},{+}\\rangle + i|{-},{-}\\rangle)/\\sqrt{2}"}</Tex>. Two give{" "}
            <Tex>{"|{-},{-}\\rangle"}</Tex>.
          </Lead>
          <BraidLab />
        </div>
      ),
    },
    {
      id: "minimal",
      block: B5,
      title: "The smallest braiding experiment",
      subtitle: "Three qubits, two entangling measurements",
      content: (
        <div className="space-y-4">
          <Lead>
            Cut the lattice down to three neighbouring <Tex>{"z"}</Tex> links <Tex>{"A"}</Tex>, <Tex>{"C"}</Tex>,{" "}
            <Tex>{"B"}</Tex> and the links between them. <Tex>{"A"}</Tex> and <Tex>{"B"}</Tex> are the Majorana pairs and{" "}
            <Tex>{"C"}</Tex> is the background. Exchange = measure <Tex>{"K_D"}</Tex>, then <Tex>{"K_E"}</Tex>, then{" "}
            <Tex>{"S = K_C"}</Tex>. Truncated to one qubit per <Tex>{"z"}</Tex> link, this needs only one- and two-qubit
            measurements.
          </Lead>
          <MinimalBraidLab />
        </div>
      ),
    },
    {
      id: "linking",
      block: B5,
      title: "Fusion remembers linking",
      subtitle: "Create two pairs from vacuum and fuse them again",
      content: (
        <div className="space-y-4">
          <Lead>
            Pull a pair of Majoranas out of the vacuum and fuse it back: no fermion. Now pull a second pair through the
            first one before closing either. The two worldlines are linked, and both pairs fuse to a fermion.
          </Lead>
          <LinkingLab />
        </div>
      ),
    },
    {
      id: "adiabatic",
      block: B5,
      title: "Measurements or Hamiltonians",
      subtitle: "The same deformation, done slowly",
      content: (
        <div className="space-y-5">
          <TwoCol
            left={
              <Card title="Circuit model" tone="cyan">
                <p className="text-sm text-muted-foreground">
                  Deform the code by measuring link operators. Random outcomes are fixed with Pauli corrections. This is
                  what all the labs in this lecture do.
                </p>
              </Card>
            }
            right={
              <Card title="Adiabatic" tone="violet">
                <Formula>{"H = -J \\sum_{l \\in M} K_l - h \\sum_{l \\notin M} K_l, \\quad h \\ll J"}</Formula>
                <p className="text-sm text-muted-foreground">
                  The Abelian phase of the honeycomb model. To move a pair, lower its coupling from <Tex>{"J"}</Tex> to{" "}
                  <Tex>{"h"}</Tex> and raise the new one. Done slowly, no fermions appear at all.
                </p>
              </Card>
            }
          />
          <Callout variant="physics">
            Matching codes give non-Abelian Majoranas with full topological protection, using only two-qubit
            interactions. Unlike nanowire Majoranas, they do not rely on fermion parity conservation.
          </Callout>
          <p className="text-sm text-muted-foreground">
            Want to keep playing?{" "}
            <Link href="/majorana" className="font-medium text-primary underline-offset-4 hover:underline">
              Open the Majorana lattice demo
            </Link>
            . Based on J. R. Wootton, <em>A family of stabilizer codes for D(Z₂) anyons and Majorana modes</em>,
            arXiv:1501.07779.
          </p>
        </div>
      ),
    },
  ],
}
