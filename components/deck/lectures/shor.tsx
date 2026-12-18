"use client"

import type { Lecture } from "../types"
import { Lead, Formula, Bullets, TwoCol, Card, Callout, Term, Tex } from "../primitives"

const B7 = "Block 7 · Number theory & RSA"
const B8 = "Block 8 · Order finding"
const B9 = "Block 9 · Phase to integer"

export const shorLecture: Lecture = {
  id: "shor",
  tag: "SH",
  group: "algs",
  title: "Period Finding & Shor’s Algorithm",
  subtitle: "Factoring reduces to order finding; order finding is phase estimation; continued fractions finish it.",
  accent: "var(--rose)",
  wip: true,
  blocks: [
    "Modular arithmetic, RSA, and the reduction to order finding",
    "The multiplication operator, its eigenstates, and the |1⟩ trick",
    "Continued fractions, failure modes, N = 21, and reality",
  ],
  slides: [
    {
      id: "shor-intro",
      block: B7,
      title: "A classical algorithm with one quantum subroutine",
      subtitle: "The opposite of the popular account",
      content: (
        <>
          <Lead>
            Given <Tex>{"x"}</Tex> and <Tex>{"N"}</Tex>, find the smallest <Tex>{"r"}</Tex> with <Tex>{"x^r\\equiv1\\pmod N"}</Tex>.
            Solving that efficiently breaks the cryptosystem that protects most internet traffic.
          </Lead>
          <Callout variant="idea">
            The reduction of factoring to order finding is ordinary number theory that predates quantum computing. The
            quantum computer contributes exactly one thing — the order — and every other step runs classically.
          </Callout>
          <Callout variant="warn" label="Notation clash">
            Here <Tex>{"N"}</Tex> is the integer to factor and <Tex>{"L=\\lceil\\log_2N\\rceil"}</Tex> its bit length. Fourier
            dimensions are written <Tex>{"2^t"}</Tex>. Efficient means polynomial in <Tex>{"L"}</Tex>, not <Tex>{"N"}</Tex>.
          </Callout>
        </>
      ),
    },
    {
      id: "mod-arith",
      block: B7,
      title: "Arithmetic modulo N",
      subtitle: "Units, Euclid, and the order",
      content: (
        <TwoCol
          left={
            <Bullets
              items={[
                <><Tex>{"x"}</Tex> is a <Term>unit</Term> iff <Tex>{"\\gcd(x,N)=1"}</Tex>; units form <Tex>{"\\mathbb Z_N^*"}</Tex>, of size <Tex>{"\\phi(N)"}</Tex>.</>,
                <><Tex>{"\\phi(pq)=(p-1)(q-1)"}</Tex> for distinct primes.</>,
                <>Euclid: <Tex>{"\\gcd(a,b)=\\gcd(b,a\\bmod b)"}</Tex>, <Tex>{"O(L^2)"}</Tex>. Two thousand years old; Shor calls it twice.</>,
                <><Term>Order</Term> <Tex>{"r=\\mathrm{ord}_N(x)"}</Tex>: least <Tex>{"r>0"}</Tex> with <Tex>{"x^r\\equiv1"}</Tex>. Lagrange: <Tex>{"r\\mid\\phi(N)"}</Tex>, so <Tex>{"r<N"}</Tex>.</>,
              ]}
            />
          }
          right={
            <Card title="Order is a period" tone="rose">
              <Formula className="border-0 bg-transparent px-0 py-1">{"x^{k+r}\\equiv x^k\\pmod N"}</Formula>
              <p className="text-sm leading-relaxed text-muted-foreground">
                <Tex>{"N=15,\\ x=7"}</Tex>: <Tex>{"1,7,4,13,1,7,4,13,\\dots"}</Tex> so <Tex>{"r=4"}</Tex>. No classical algorithm
                polynomial in <Tex>{"L"}</Tex> is known.
              </p>
            </Card>
          }
        />
      ),
    },
    {
      id: "rsa",
      block: B7,
      title: "Why anyone cares: RSA",
      subtitle: "Factor N and the private key falls out",
      content: (
        <TwoCol
          left={
            <Card title="RSA" tone="rose">
              <Bullets
                items={[
                  <><Tex>{"N=pq"}</Tex>, choose <Tex>{"e"}</Tex> coprime to <Tex>{"\\phi(N)"}</Tex>, <Tex>{"ed\\equiv1\\pmod{\\phi(N)}"}</Tex>.</>,
                  <>Publish <Tex>{"(N,e)"}</Tex>; keep <Tex>{"d"}</Tex>.</>,
                  <>Encrypt <Tex>{"C=M^e"}</Tex>; decrypt <Tex>{"C^d=M"}</Tex>. Both <Tex>{"O(L^3)"}</Tex>.</>,
                ]}
              />
            </Card>
          }
          right={
            <>
              <Formula>{"\\text{GNFS: }\\exp\\!\\big(c\\,L^{1/3}(\\log L)^{2/3}\\big),\\ c\\approx1.9"}</Formula>
              <Lead>
                Sub-exponential but super-polynomial. Record: RSA-250 (829 bits), Feb 2020, about 2700 core-years.
                Deployed keys are 2048 bits or more.
              </Lead>
            </>
          }
        />
      ),
    },
    {
      id: "sqrt-one",
      block: B7,
      title: "A non-trivial square root of 1 reveals a factor",
      subtitle: "Factoring is the search for one",
      content: (
        <>
          <Formula>{"y^2\\equiv1\\pmod N,\\ 1<y<N-1\\;\\Rightarrow\\;\\gcd(y\\pm1,N)\\text{ is a non-trivial factor}"}</Formula>
          <TwoCol
            left={
              <Lead>
                <Tex>{"N\\mid(y-1)(y+1)"}</Tex> but divides neither factor, since both lie strictly between 0 and{" "}
                <Tex>{"N"}</Tex>. So each shares a proper factor with <Tex>{"N"}</Tex>.
              </Lead>
            }
            right={
              <Callout variant="idea" label="The link">
                If <Tex>{"r"}</Tex> is even, <Tex>{"y=x^{r/2}"}</Tex> squares to 1 and is not 1 by minimality. The only way to
                fail is <Tex>{"x^{r/2}\\equiv-1"}</Tex>.
              </Callout>
            }
          />
          <Callout variant="note" label="Theorem 7.7">
            For odd <Tex>{"N"}</Tex> with <Tex>{"m"}</Tex> distinct primes and random <Tex>{"x\\in\\mathbb Z_N^*"}</Tex>:{" "}
            <Tex>{"\\Pr[r\\text{ even and }x^{r/2}\\not\\equiv-1]\\ge1-2^{1-m}"}</Tex>. For RSA moduli, at least 1/2.
          </Callout>
        </>
      ),
    },
    {
      id: "algorithm",
      block: B7,
      title: "Shor’s algorithm, in six steps",
      subtitle: "Only step 5 is quantum",
      content: (
        <div className="grid gap-3 md:grid-cols-2">
          <Card title="1 · Prime?">Miller–Rabin or AKS. If prime, stop.</Card>
          <Card title="2 · Even?">Return 2.</Card>
          <Card title="3 · Perfect power?">
            <Tex>{"N=a^b"}</Tex>? <Tex>{"O(L)"}</Tex> exponents, binary search each.
          </Card>
          <Card title="4 · Random base">
            Pick <Tex>{"x"}</Tex>; if <Tex>{"\\gcd(x,N)>1"}</Tex> you got lucky.
          </Card>
          <Card title="5 · Find the order" tone="rose">
            Quantum. If <Tex>{"r"}</Tex> odd or <Tex>{"x^{r/2}\\equiv-1"}</Tex>, back to step 4.
          </Card>
          <Card title="6 · Extract">
            <Tex>{"\\gcd(x^{r/2}\\pm1,N)"}</Tex> by Euclid.
          </Card>
        </div>
      ),
    },
    {
      id: "fifteen",
      block: B7,
      title: "Factoring 15 by hand, twice",
      subtitle: "One success, one instructive failure",
      content: (
        <TwoCol
          left={
            <Card title="x = 7" tone="emerald">
              <Bullets
                items={[
                  <><Tex>{"r=4"}</Tex>, even; <Tex>{"y=7^2\\equiv4\\ne14"}</Tex>.</>,
                  <><Tex>{"\\gcd(3,15)=3"}</Tex>, <Tex>{"\\gcd(5,15)=5"}</Tex>.</>,
                  <><Tex>{"15=3\\times5"}</Tex>.</>,
                ]}
              />
            </Card>
          }
          right={
            <Card title="x = 14" tone="rose">
              <Bullets
                items={[
                  <><Tex>{"14\\equiv-1"}</Tex>, so <Tex>{"r=2"}</Tex>.</>,
                  <><Tex>{"y=14=N-1"}</Tex>: the excluded case.</>,
                  <>Not a flaw — exactly the event Theorem 7.7 bounds. One of eight units fails this way.</>,
                ]}
              />
            </Card>
          }
        />
      ),
    },
    {
      id: "mult-operator",
      block: B8,
      title: "The multiplication operator",
      subtitle: "The hardest quantum component is ordinary arithmetic",
      content: (
        <>
          <Formula>{"U_x|y\\rangle=\\begin{cases}|xy\\bmod N\\rangle & 0\\le y<N\\\\ |y\\rangle & N\\le y<2^L\\end{cases}"}</Formula>
          <Lead>
            <Tex>{"U_x"}</Tex> permutes the basis, hence is unitary — because <Tex>{"x^{-1}"}</Tex> exists. Without{" "}
            <Tex>{"\\gcd(x,N)=1"}</Tex> multiplication is not injective; the same coprimality step 4 checks.
          </Lead>
        </>
      ),
    },
    {
      id: "eigenstates",
      block: B8,
      title: "Eigenstates and eigenvalues",
      subtitle: "The answer sits in the denominator of a phase",
      content: (
        <>
          <Formula>{"|u_s\\rangle=\\frac{1}{\\sqrt r}\\sum_{k=0}^{r-1}e^{-2\\pi isk/r}|x^k\\bmod N\\rangle,\\qquad U_x|u_s\\rangle=e^{2\\pi is/r}|u_s\\rangle"}</Formula>
          <TwoCol
            left={
              <Lead>
                Applying <Tex>{"U_x"}</Tex> shifts <Tex>{"k\\to k+1"}</Tex>; the shifted sum wraps around because{" "}
                <Tex>{"x^r\\equiv1"}</Tex>, pulling out one factor <Tex>{"e^{2\\pi is/r}"}</Tex>.
              </Lead>
            }
            right={
              <Callout variant="idea">
                <Tex>{"\\varphi=s/r"}</Tex>. Phase estimation reads phases. Everything remaining is removing obstacles.
              </Callout>
            }
          />
        </>
      ),
    },
    {
      id: "trick",
      block: B8,
      title: "The preparation trick",
      subtitle: "The prettiest step in the course",
      content: (
        <>
          <Formula>{"\\frac{1}{\\sqrt r}\\sum_{s=0}^{r-1}|u_s\\rangle=\\frac1r\\sum_{k}\\Big(\\sum_s e^{-2\\pi isk/r}\\Big)|x^k\\rangle=|1\\rangle"}</Formula>
          <TwoCol
            left={
              <Lead>
                Each <Tex>{"|u_s\\rangle"}</Tex> presupposes <Tex>{"r"}</Tex> and cannot be built. Their uniform superposition is a
                computational basis state — one <Tex>{"X"}</Tex> gate. The roots-of-unity lemma kills every{" "}
                <Tex>{"k\\neq0"}</Tex>.
              </Lead>
            }
            right={
              <Callout variant="physics" label="Payoff">
                By Lecture 8, feeding <Tex>{"|1\\rangle"}</Tex> returns <Tex>{"s/r"}</Tex> for uniformly random <Tex>{"s"}</Tex>. Which
                eigenstate became harmless randomness — like the offset <Tex>{"x_0"}</Tex> in Simon.
              </Callout>
            }
          />
        </>
      ),
    },
    {
      id: "modexp",
      block: B8,
      title: "Controlled modular exponentiation",
      subtitle: "The expensive part is not the one with the famous name",
      content: (
        <>
          <Formula>{"U_x^{2^j}|y\\rangle=|x^{2^j}y\\bmod N\\rangle,\\qquad |z\\rangle|y\\rangle\\mapsto|z\\rangle|x^zy\\bmod N\\rangle"}</Formula>
          <TwoCol
            left={
              <Bullets
                items={[
                  <><Tex>{"x^{2^j}"}</Tex> is squared classically in advance; the circuit multiplies by a known constant.</>,
                  <>Compile to Toffoli + CNOT, copy out, <Term>uncompute</Term>: <Tex>{"O(L^2)"}</Tex> each, <Tex>{"O(L^3)"}</Tex> total.</>,
                  <>Leftover garbage would decohere the counting register and destroy the interference.</>,
                ]}
              />
            }
            right={
              <Card title="Resources" tone="rose">
                <ul className="flex flex-col gap-1.5 text-sm leading-relaxed">
                  <li>Counting register: <Tex>{"t=2L+O(1)"}</Tex></li>
                  <li>Work register: <Tex>{"L"}</Tex>, plus <Tex>{"O(L)"}</Tex> ancillas</li>
                  <li>Modular exponentiation: <Tex>{"O(L^3)"}</Tex></li>
                  <li><Tex>{"\\mathrm{QFT}^\\dagger"}</Tex>: <Tex>{"O(L^2)"}</Tex> or <Tex>{"O(L\\log L)"}</Tex></li>
                </ul>
              </Card>
            }
          />
        </>
      ),
    },
    {
      id: "continued-fractions",
      block: B9,
      title: "Continued fractions",
      subtitle: "Recovering a denominator from an approximation",
      content: (
        <TwoCol
          left={
            <>
              <Formula>{"\\varphi=a_0+\\cfrac{1}{a_1+\\cfrac{1}{a_2+\\cdots}},\\quad h_i=a_ih_{i-1}+h_{i-2}"}</Formula>
              <Callout variant="idea" label="Theorem 9.3">
                If <Tex>{"|s/r-\\varphi|\\le1/(2r^2)"}</Tex>, then <Tex>{"s/r"}</Tex> is a convergent of <Tex>{"\\varphi"}</Tex>. Since{" "}
                <Tex>{"r<N"}</Tex>, <Tex>{"2L+1"}</Tex> bits suffice: <Tex>{"t=2L+O(1)"}</Tex>.
              </Callout>
            </>
          }
          right={
            <Card title="φ = 341/2048" tone="rose">
              <ul className="flex flex-col gap-1.5 font-mono text-sm leading-relaxed">
                <li>a₀ = 0 → 0/1</li>
                <li>a₁ = 6 → 1/6 ≈ 0.166667</li>
                <li>a₂ = 170 → 170/1021</li>
                <li>a₃ = 2 → 341/2048</li>
              </ul>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                The abrupt jump in denominator after 1/6 is the signature of the fraction we want.
              </p>
            </Card>
          }
        />
      ),
    },
    {
      id: "failures",
      block: B9,
      title: "Failure modes, and how to detect them",
      subtitle: "Never a wrong answer, only occasionally no answer",
      content: (
        <div className="grid gap-3 md:grid-cols-2">
          <Card title="Poor estimate" tone="amber">
            Best estimate w.p. <Tex>{"\\ge4/\\pi^2"}</Tex>; residual risk tuned by <Tex>{"\\epsilon"}</Tex>.
          </Card>
          <Card title="gcd(s, r) > 1" tone="amber">
            Lowest terms yield a divisor <Tex>{"r'"}</Tex> of <Tex>{"r"}</Tex>. Repeat; lcm of two runs works with constant
            probability.
          </Card>
          <Card title="The check" tone="emerald">
            Test <Tex>{"x^{r'}\\equiv1\\pmod N"}</Tex> classically in <Tex>{"O(L^3)"}</Tex>. Catches both of the above.
          </Card>
          <Card title="Unlucky base" tone="amber">
            <Tex>{"r"}</Tex> odd or <Tex>{"x^{r/2}\\equiv-1"}</Tex>: draw a new <Tex>{"x"}</Tex>. Probability at most 1/2.
          </Card>
        </div>
      ),
    },
    {
      id: "twenty-one",
      block: B9,
      title: "Worked example: N = 21",
      subtitle: "A genuinely leaky case",
      content: (
        <TwoCol
          left={
            <Bullets
              items={[
                <><Tex>{"L=5"}</Tex>, <Tex>{"t=11"}</Tex>, transform dimension 2048. Draw <Tex>{"x=2"}</Tex>; secretly <Tex>{"r=6"}</Tex>.</>,
                <>Measure 341 (most likely for <Tex>{"s=1"}</Tex>, p ≈ 0.68). Convergents: last denominator below 21 is <Tex>{"r'=6"}</Tex>.</>,
                <>Check <Tex>{"2^6=64\\equiv1"}</Tex>. <Tex>{"y=2^3=8\\ne20"}</Tex>.</>,
                <><Tex>{"\\gcd(7,21)=7"}</Tex>, <Tex>{"\\gcd(9,21)=3"}</Tex>: <Tex>{"21=3\\times7"}</Tex>.</>,
              ]}
            />
          }
          right={
            <>
              <Callout variant="warn" label="Instructive failure">
                Measuring 1024 gives <Tex>{"\\varphi=1/2"}</Tex> (<Tex>{"s=3"}</Tex>, <Tex>{"\\gcd(3,6)=3"}</Tex>), so{" "}
                <Tex>{"r'=2"}</Tex>. Check: <Tex>{"2^2=4\\not\\equiv1"}</Tex>. Discard, repeat.
              </Callout>
              <Callout variant="note" label="Why not 15?">
                Every order mod 15 is 1, 2 or 4: all phases exact, continued fractions trivial. It exercises none of the
                machinery.
              </Callout>
            </>
          }
        />
      ),
    },
    {
      id: "hsp",
      block: B9,
      title: "The hidden subgroup problem",
      subtitle: "Four algorithms, one structure",
      content: (
        <>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-card/60 text-muted-foreground">
                <tr>
                  <th className="px-4 py-2 font-medium">Algorithm</th>
                  <th className="px-4 py-2 font-medium">Group G</th>
                  <th className="px-4 py-2 font-medium">Hidden H</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-border">
                  <td className="px-4 py-2">Bernstein–Vazirani</td>
                  <td className="px-4 py-2"><Tex>{"(\\mathbb Z_2)^n"}</Tex></td>
                  <td className="px-4 py-2">from the hidden string</td>
                </tr>
                <tr className="border-t border-border">
                  <td className="px-4 py-2">Simon</td>
                  <td className="px-4 py-2"><Tex>{"(\\mathbb Z_2)^n"}</Tex></td>
                  <td className="px-4 py-2"><Tex>{"\\{0,c\\}"}</Tex></td>
                </tr>
                <tr className="border-t border-border">
                  <td className="px-4 py-2">Order finding / Shor</td>
                  <td className="px-4 py-2"><Tex>{"\\mathbb Z"}</Tex></td>
                  <td className="px-4 py-2"><Tex>{"r\\mathbb Z"}</Tex></td>
                </tr>
                <tr className="border-t border-border">
                  <td className="px-4 py-2">Discrete log</td>
                  <td className="px-4 py-2"><Tex>{"\\mathbb Z_{p-1}\\times\\mathbb Z_{p-1}"}</Tex></td>
                  <td className="px-4 py-2"><Tex>{"\\langle(\\ell,-1)\\rangle"}</Tex></td>
                </tr>
              </tbody>
            </table>
          </div>
          <Callout variant="idea">
            Abelian <Tex>{"G"}</Tex>: solved. Non-abelian: open — graph isomorphism (symmetric group) and lattice shortest
            vector (dihedral group). That is why post-quantum cryptography bets on lattices.
          </Callout>
        </>
      ),
    },
    {
      id: "reality",
      block: B9,
      title: "Reality check",
      subtitle: "The cost, honestly",
      content: (
        <>
          <Formula>{"T_{\\text{Shor}}(L)=O(L^3)\\quad\\text{or}\\quad O(L^2\\log L\\log\\log L)"}</Formula>
          <TwoCol
            left={
              <Bullets
                items={[
                  <>Super-polynomial over the number field sieve — not exponential, since GNFS is already sub-exponential.</>,
                  <>RSA-2048 estimates: ~20M noisy qubits for 8 hours (2021), under 1M (2025).</>,
                  <>Today: ~<Tex>{"10^3"}</Tex> physical qubits, <Tex>{"10^3\\text{–}10^5"}</Tex> gates before decoherence.</>,
                ]}
              />
            }
            right={
              <Callout variant="warn" label="Small demos prove little">
                Factoring 15, 21 or 35 typically relies on knowing the answer to simplify the circuit. Ask what was compiled
                away.
              </Callout>
            }
          />
        </>
      ),
    },
  ],
}
