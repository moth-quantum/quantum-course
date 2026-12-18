"use client"

import type { Lecture } from "../types"
import { Lead, Formula, Bullets, TwoCol, Card, Callout, Term, Tex, TexBlock } from "../primitives"
import { OrderFindingLab } from "@/components/lecture/order-finding-lab"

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
    "Modular arithmetic, RSA, the reduction to order finding, and what is classically easy",
    "The shape of the circuit, the multiplication operator, its eigenstates, the |1⟩ trick, and the cost",
    "Continued fractions, register size, failure modes, N = 21, the hidden subgroup problem, and reality",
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
          <TwoCol
            left={
              <Callout variant="idea">
                The reduction of factoring to order finding is ordinary number theory that predates quantum computing. The
                quantum computer contributes exactly one thing, the order, and every other step runs classically. So look for
                quantum advantage in subroutines, not in whole problems.
              </Callout>
            }
            right={
              <Card title="How this lecture runs" tone="rose">
                <p className="text-sm leading-relaxed text-foreground/85">
                  Start from the whole factoring algorithm, find the one step that is hard, then take that step apart. Block 7
                  is entirely classical. Block 8 is short, because phase estimation did most of the work. Block 9 turns the
                  measured phase back into an integer.
                </p>
              </Card>
            }
          />
          <Callout variant="warn" label="Notation clash">
            Here <Tex>{"N"}</Tex> is the integer to factor and <Tex>{"L=\\lceil\\log_2N\\rceil"}</Tex> its bit length. In
            Lectures 7 and 8, <Tex>{"N"}</Tex> was <Tex>{"2^n"}</Tex>; now Fourier dimensions are written <Tex>{"2^t"}</Tex>.
            Efficient means polynomial in <Tex>{"L"}</Tex>, not <Tex>{"N"}</Tex>. Trial division up to{" "}
            <Tex>{"\\sqrt N"}</Tex> costs <Tex>{"O(2^{L/2})"}</Tex>: useless at <Tex>{"L=2048"}</Tex>.
          </Callout>
        </>
      ),
    },
    {
      id: "mod-arith",
      block: B7,
      title: "Arithmetic modulo N",
      subtitle: "Units, the totient, and Euclid",
      content: (
        <TwoCol
          left={
            <Bullets
              items={[
                <>
                  <Tex>{"\\mathbb Z_N=\\{0,1,\\dots,N-1\\}"}</Tex> with addition and multiplication modulo <Tex>{"N"}</Tex>.
                </>,
                <>
                  <Tex>{"x"}</Tex> has an inverse iff <Tex>{"\\gcd(x,N)=1"}</Tex>. It is then a <Term>unit</Term>; the units
                  form the group <Tex>{"\\mathbb Z_N^*"}</Tex>.
                </>,
                <>
                  <Term>Euler’s totient</Term> <Tex>{"\\phi(N)=|\\mathbb Z_N^*|"}</Tex>: how many of{" "}
                  <Tex>{"1,\\dots,N"}</Tex> are coprime to <Tex>{"N"}</Tex>, i.e. share no factor with it. Written{" "}
                  <Tex>{"\\phi"}</Tex>, not the phase <Tex>{"\\varphi"}</Tex>.
                </>,
                <>
                  <Tex>{"\\phi(p)=p-1"}</Tex> for a prime; <Tex>{"\\phi(pq)=(p-1)(q-1)"}</Tex> for distinct primes, the RSA case.
                </>,
              ]}
            />
          }
          right={
            <Card title="Euclid’s algorithm" tone="rose">
              <TexBlock>{"\\gcd(a,b)=\\gcd(b,\\,a\\bmod b),\\ \\text{until the remainder is }0"}</TexBlock>
              <ul className="mt-3 flex flex-col gap-1 font-mono text-sm leading-relaxed">
                <li>2048 = 6 · 341 + 2</li>
                <li>341 = 170 · 2 + 1</li>
                <li>2 = 2 · 1 + 0 → gcd(2048, 341) = 1</li>
              </ul>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Every two steps at least halve the smaller argument: <Tex>{"O(L)"}</Tex> divisions. Charging{" "}
                <Tex>{"O(L^2)"}</Tex> each gives a crude <Tex>{"O(L^3)"}</Tex>; adding up their true costs gives{" "}
                <Tex>{"O(L^2)"}</Tex>. More than two thousand years old, and Shor calls it twice. Keep the quotients 6, 170, 2
                in mind for Block 9.
              </p>
            </Card>
          }
        />
      ),
    },
    {
      id: "order",
      block: B7,
      title: "The order is a period",
      subtitle: "Multiply by x until you are back at 1",
      content: (
        <TwoCol
          left={
            <>
              <Formula>{"r=\\mathrm{ord}_N(x):\\ \\text{least }r>0\\text{ with }x^r\\equiv1\\pmod N"}</Formula>
              <Lead>
                Picture <Tex>{"\\mathbb Z_N"}</Tex> as a clock with <Tex>{"N"}</Tex> positions. Start at 1 and keep multiplying
                by <Tex>{"x"}</Tex>. The number of steps until you land on 1 again is the order.
              </Lead>
              <Bullets
                items={[
                  <>
                    It exists for a unit, because <Tex>{"\\mathbb Z_N^*"}</Tex> is finite: the powers cannot all differ, so they
                    close into a cycle. Lagrange gives <Tex>{"r\\mid\\phi(N)"}</Tex>, so <Tex>{"r<N"}</Tex>.
                  </>,
                  <>
                    <Tex>{"x^{k+r}=x^kx^r\\equiv x^k"}</Tex>: the sequence <Tex>{"1,x,x^2,\\dots"}</Tex> is periodic with period
                    exactly <Tex>{"r"}</Tex>. Periods are what the Fourier transform finds.
                  </>,
                ]}
              />
            </>
          }
          right={
            <>
              <Card title="N = 15" tone="rose">
                <p className="font-mono text-sm leading-relaxed">
                  x = 7: 7, 49 ≡ 4, 28 ≡ 13, 91 ≡ 1 → r = 4
                </p>
                <p className="mt-1 font-mono text-sm leading-relaxed">x = 4: 16 ≡ 1 → r = 2</p>
              </Card>
              <div className="h-3" />
              <Callout variant="warn" label="The hard part">
                No classical algorithm polynomial in <Tex>{"L"}</Tex> is known, and none is believed to exist. The naive method
                takes <Tex>{"r"}</Tex> steps, and <Tex>{"r"}</Tex> can be close to <Tex>{"N"}</Tex>: exponential in{" "}
                <Tex>{"L"}</Tex>.
              </Callout>
            </>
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
                  <>
                    <Term>Keys</Term>: primes <Tex>{"p,q"}</Tex>; <Tex>{"N=pq"}</Tex> and <Tex>{"\\phi(N)=(p-1)(q-1)"}</Tex>, both{" "}
                    <Tex>{"O(L^2)"}</Tex>. Choose a public <Tex>{"e"}</Tex> with <Tex>{"\\gcd(e,\\phi(N))=1"}</Tex>; Euclid gives
                    the private <Tex>{"d"}</Tex> with <Tex>{"ed\\equiv1\\pmod{\\phi(N)}"}</Tex>.
                  </>,
                  <>
                    Publish <Tex>{"(N,e)"}</Tex>, keep <Tex>{"d"}</Tex>, discard <Tex>{"p"}</Tex> and <Tex>{"q"}</Tex>.
                  </>,
                  <>
                    Anyone encrypts <Tex>{"C=M^e\\bmod N"}</Tex>, for example a client sending a password to a bank over a public
                    channel. Only the bank decrypts: <Tex>{"C^d=M^{ed}\\equiv M"}</Tex>. Repeated squaring: <Tex>{"O(L^3)"}</Tex>.
                  </>,
                ]}
              />
            </Card>
          }
          right={
            <>
              <Lead>
                The attack: <Tex>{"d"}</Tex> needs <Tex>{"\\phi(N)"}</Tex>, which needs <Tex>{"p"}</Tex> and <Tex>{"q"}</Tex>. The best
                known general classical method is the general number field sieve:
              </Lead>
              <Formula>{"\\exp\\!\\big(c\\,L^{1/3}(\\ln L)^{2/3}\\big),\\quad c\\approx1.7"}</Formula>
              <p className="text-sm leading-relaxed text-muted-foreground">
                In terms of <Tex>{"\\ln N"}</Tex> the same cost reads <Tex>{"\\exp\\big(1.92\\,(\\ln N)^{1/3}(\\ln\\ln N)^{2/3}\\big)"}</Tex>.
                Sub-exponential, but super-polynomial. Record: RSA-250 (829 bits), February 2020, about 2700 core-years.
                Deployed keys are 2048 bits or more.
              </p>
            </>
          }
        />
      ),
    },
    {
      id: "sqrt-one",
      block: B7,
      title: "A non-trivial square root of 1 reveals a factor",
      subtitle: "Theorem 7.6: factoring is the search for one",
      content: (
        <>
          <Formula>{"y^2\\equiv1\\pmod N,\\ 1<y<N-1\\;\\Rightarrow\\;\\gcd(y-1,N)\\text{ or }\\gcd(y+1,N)\\text{ is a non-trivial factor}"}</Formula>
          <TwoCol
            left={
              <>
                <Lead>
                  <Tex>{"N\\mid(y-1)(y+1)"}</Tex>. If <Tex>{"\\gcd(y-1,N)=1"}</Tex>, then <Tex>{"N\\mid y+1"}</Tex>, impossible since{" "}
                  <Tex>{"2<y+1<N"}</Tex>. And <Tex>{"\\gcd(y-1,N)\\le y-1<N"}</Tex>, so the factor is proper. Both gcds cost{" "}
                  <Tex>{"O(L^2)"}</Tex>.
                </Lead>
                <p className="mt-3 text-muted-foreground">
                  The excluded <Tex>{"y=1"}</Tex> and <Tex>{"y=N-1\\equiv-1"}</Tex> are square roots of 1 for every{" "}
                  <Tex>{"N"}</Tex>, and useless: they give <Tex>{"\\gcd(0,N)=N"}</Tex> and <Tex>{"\\gcd(N,N)=N"}</Tex>. A prime has
                  only these two; a composite always has others.
                </p>
              </>
            }
            right={
              <Callout variant="idea" label="The link to the order">
                Take <Tex>{"x"}</Tex> coprime to <Tex>{"N"}</Tex> with even order <Tex>{"r"}</Tex>. Then{" "}
                <Tex>{"y=x^{r/2}\\bmod N"}</Tex> squares to <Tex>{"x^r\\equiv1"}</Tex>, and is not 1 because <Tex>{"r"}</Tex> is
                minimal. The only way left to fail is <Tex>{"x^{r/2}\\equiv-1"}</Tex>. Factoring has become: find a good{" "}
                <Tex>{"x"}</Tex>, and its order.
              </Callout>
            }
          />
        </>
      ),
    },
    {
      id: "random-base",
      block: B7,
      title: "A random base usually works",
      subtitle: "Theorem 7.7: finding a good x is not the problem",
      content: (
        <>
          <Formula>{"N=p_1^{\\alpha_1}\\cdots p_m^{\\alpha_m}\\text{ odd},\\ m\\ge2:\\quad\\Pr\\big[r\\text{ even and }x^{r/2}\\not\\equiv-1\\big]\\ge1-\\frac{1}{2^{m-1}}"}</Formula>
          <TwoCol
            left={
              <Lead>
                For <Tex>{"x"}</Tex> uniform in <Tex>{"\\mathbb Z_N^*"}</Tex>. RSA has <Tex>{"m=2"}</Tex>, the worst case: at least
                1/2. A random base is more likely good than bad, and after a bad one you simply draw again. The hard part is
                still <Tex>{"r"}</Tex>.
              </Lead>
            }
            right={
              <Card title="Where the bound comes from" tone="default">
                <p className="text-sm leading-relaxed text-foreground/85">
                  By the Chinese remainder theorem, a random <Tex>{"x"}</Tex> is <Tex>{"m"}</Tex> independent random elements,
                  one in each cyclic factor <Tex>{"\\mathbb Z^*_{p_i^{\\alpha_i}}"}</Tex>. Let <Tex>{"2^{d_i}"}</Tex> be the power
                  of two in each local order. Both failures need all the <Tex>{"d_i"}</Tex> to agree (all zero, or all equal and
                  non-zero). Each takes a given value with probability at most 1/2, so they all agree with probability at most{" "}
                  <Tex>{"2^{-(m-1)}"}</Tex>. Full proof: Nielsen and Chuang, Appendix 4.3.
                </p>
              </Card>
            }
          />
        </>
      ),
    },
    {
      id: "algorithm",
      block: B7,
      title: "Shor’s algorithm, in six steps",
      subtitle: "Only step 5 is quantum",
      content: (
        <>
          <div className="grid gap-3 md:grid-cols-3">
            <Card title="1 · Prime?">Miller–Rabin or AKS. If prime, there is nothing to factor.</Card>
            <Card title="2 · Even?">Return 2.</Card>
            <Card title="3 · Perfect power?">
              <Tex>{"N=a^b"}</Tex>, <Tex>{"a,b\\ge2"}</Tex>? Only <Tex>{"O(L)"}</Tex> exponents, binary search for each root.
            </Card>
            <Card title="4 · Random base">
              Pick <Tex>{"x\\in\\{2,\\dots,N-1\\}"}</Tex>. If <Tex>{"\\gcd(x,N)>1"}</Tex>, you found a factor by luck.
            </Card>
            <Card title="5 · Find the order" tone="rose">
              Quantum. If <Tex>{"r"}</Tex> is odd or <Tex>{"x^{r/2}\\equiv-1"}</Tex>, back to step 4. Else{" "}
              <Tex>{"y=x^{r/2}\\bmod N"}</Tex>.
            </Card>
            <Card title="6 · Extract">
              <Tex>{"\\gcd(y-1,N)"}</Tex> and <Tex>{"\\gcd(y+1,N)"}</Tex> by Euclid; return the non-trivial one.
            </Card>
          </div>
          <TwoCol
            left={
              <Callout variant="note" label="Why steps 1 to 3">
                They leave an odd composite with at least two distinct prime factors, so Theorem 7.7 applies at step 5: at most
                two attempts expected, and step 6 then succeeds with certainty by Theorem 7.6. For an RSA modulus the answer to
                all three is trivially no.
              </Callout>
            }
            right={
              <Callout variant="note" label="All the factors">
                Divide <Tex>{"N"}</Tex> by the factor found and recurse on both parts, using step 1 to know when to stop.{" "}
                <Tex>{"N"}</Tex> has at most <Tex>{"L"}</Tex> prime factors, so this costs a factor <Tex>{"L"}</Tex> at most.
              </Callout>
            }
          />
        </>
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
                  <>
                    <Tex>{"\\gcd(7,15)=1"}</Tex>; <Tex>{"r=4"}</Tex>, even.
                  </>,
                  <>
                    <Tex>{"y=7^2=49\\equiv4\\ne14"}</Tex>.
                  </>,
                  <>
                    <Tex>{"\\gcd(3,15)=3"}</Tex>, <Tex>{"\\gcd(5,15)=5"}</Tex>: <Tex>{"15=3\\times5"}</Tex>. Here both gcds are
                    informative; in general only one need be.
                  </>,
                ]}
              />
            </Card>
          }
          right={
            <Card title="x = 14" tone="rose">
              <Bullets
                items={[
                  <>
                    <Tex>{"14\\equiv-1"}</Tex>, so <Tex>{"14^2\\equiv1"}</Tex> and <Tex>{"r=2"}</Tex>.
                  </>,
                  <>
                    <Tex>{"y=14=N-1"}</Tex>: exactly the excluded case.
                  </>,
                  <>Not a flaw in the algorithm: it is the event Theorem 7.7 bounds. Of the eight units modulo 15, only 14 fails this way.</>,
                ]}
              />
            </Card>
          }
        />
      ),
    },
    {
      id: "classically-easy",
      block: B7,
      title: "What is classically easy",
      subtitle: "Arithmetic modulo N is not why factoring is hard",
      content: (
        <TwoCol
          left={
            <Bullets
              items={[
                <>
                  Addition mod <Tex>{"N"}</Tex>: <Tex>{"O(L)"}</Tex>. Multiplication and division: <Tex>{"O(L^2)"}</Tex> schoolbook,{" "}
                  <Tex>{"O(L\\log L)"}</Tex> at best.
                </>,
                <>
                  <Tex>{"x^a\\bmod N"}</Tex> with <Tex>{"a<N"}</Tex> by repeated squaring: at most <Tex>{"2L"}</Tex> multiplications,{" "}
                  <Tex>{"O(L^3)"}</Tex>.
                </>,
                <>
                  gcd, and hence modular inverses, by Euclid: <Tex>{"O(L^2)"}</Tex>.
                </>,
                <>
                  Primality: polynomial. AKS is deterministic, about <Tex>{"O(L^6)"}</Tex> up to logs; in practice, the faster
                  randomised Miller–Rabin.
                </>,
                <>
                  Is <Tex>{"N=a^b"}</Tex>? About <Tex>{"O(L^3)"}</Tex> up to logs.
                </>,
              ]}
            />
          }
          right={
            <Callout variant="idea" label="One gap">
              Every step of the algorithm is on this list except one: the order. That single missing line is what separates a
              laptop from a quantum computer. Everything else is at most <Tex>{"O(L^3)"}</Tex>, which is why <Tex>{"O(L^3)"}</Tex>{" "}
              reappears as the cost of the whole algorithm.
            </Callout>
          }
        />
      ),
    },
    {
      id: "shape",
      block: B8,
      title: "The shape of the quantum part",
      subtitle: "The answer first, then the justification",
      content: (
        <TwoCol
          ratio="1.25fr 1fr"
          left={
            <ol className="flex flex-col gap-2.5 text-sm leading-relaxed">
              <li className="flex gap-3">
                <span className="w-24 shrink-0 font-mono text-muted-foreground">start</span>
                <Tex>{"|0\\rangle^{\\otimes t}_c\\,|1\\rangle_w"}</Tex>
              </li>
              <li className="flex gap-3">
                <span className="w-24 shrink-0 font-mono text-muted-foreground">H⊗t</span>
                <Tex>{"\\tfrac{1}{\\sqrt{2^t}}\\sum_z|z\\rangle_c|1\\rangle_w"}</Tex>
              </li>
              <li className="flex gap-3">
                <span className="w-24 shrink-0 font-mono text-muted-foreground">x^z mod N</span>
                <span className="flex flex-col gap-1">
                  <Tex>{"\\tfrac{1}{\\sqrt{2^t}}\\sum_z|z\\rangle_c|x^z\\bmod N\\rangle_w"}</Tex>
                  <Tex>{"=\\tfrac{1}{\\sqrt r}\\sum_{s}\\Big[\\tfrac{1}{\\sqrt{2^t}}\\sum_z e^{2\\pi i(s/r)z}|z\\rangle_c\\Big]|u_s\\rangle_w"}</Tex>
                </span>
              </li>
              <li className="flex gap-3">
                <span className="w-24 shrink-0 font-mono text-muted-foreground">QFT†</span>
                <Tex>{"\\tfrac{1}{\\sqrt r}\\sum_s|\\widetilde{2^ts/r}\\rangle_c|u_s\\rangle_w"}</Tex>
              </li>
              <li className="flex gap-3">
                <span className="w-24 shrink-0 font-mono text-muted-foreground">measure</span>
                <span>
                  an integer close to <Tex>{"2^ts/r"}</Tex>, for <Tex>{"s"}</Tex> uniformly random
                </span>
              </li>
            </ol>
          }
          right={
            <>
              <Callout variant="idea" label="The middle equality">
                Modular exponentiation does not just compute <Tex>{"x^z"}</Tex>. It splits the state into <Tex>{"r"}</Tex>{" "}
                branches, and in branch <Tex>{"s"}</Tex> the counting register carries a wave of frequency <Tex>{"s/r"}</Tex>. An
                inverse Fourier transform reads a frequency off a register. The rest of this block justifies that equality.
              </Callout>
              <div className="h-3" />
              <Callout variant="note" label="The period picture">
                Measure the work register halfway and get some <Tex>{"x^{z_0}"}</Tex>. The counting register collapses to{" "}
                <Tex>{"z_0,z_0+r,z_0+2r,\\dots"}</Tex>: a comb of spacing <Tex>{"r"}</Tex> with unknown offset, as in Lecture 7.
                Same circuit, no eigenvalues needed.
              </Callout>
            </>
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
          <TwoCol
            left={
              <Lead>
                <Tex>{"\\gcd(x,N)=1"}</Tex> and <Tex>{"2^L\\ge N"}</Tex>. The second line is a convention: the register can hold
                values the arithmetic never uses, and sending each to itself is the cheapest choice. The algorithm never feeds it
                such states.
              </Lead>
            }
            right={
              <Card title="Proposition 8.2 · U_x is unitary" tone="rose">
                <p className="text-sm leading-relaxed text-foreground/85">
                  It permutes the basis. On <Tex>{"\\{0,\\dots,N-1\\}"}</Tex>, <Tex>{"xy\\equiv xy'"}</Tex> gives{" "}
                  <Tex>{"y\\equiv y'"}</Tex> after multiplying by <Tex>{"x^{-1}"}</Tex>, so the map is injective, and an injective
                  map of a finite set to itself is a bijection. A permutation matrix has orthonormal columns.
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Without an inverse, multiplication is not injective and not unitary: the same coprimality step 4 checks.
                </p>
              </Card>
            }
          />
        </>
      ),
    },
    {
      id: "eigenstates",
      block: B8,
      title: "Eigenstates and eigenvalues",
      subtitle: "Theorem 8.3: the answer sits in the denominator of a phase",
      content: (
        <>
          <Formula>{"|u_s\\rangle=\\frac{1}{\\sqrt r}\\sum_{k=0}^{r-1}e^{-2\\pi isk/r}|x^k\\bmod N\\rangle,\\qquad U_x|u_s\\rangle=e^{2\\pi is/r}|u_s\\rangle"}</Formula>
          <TwoCol
            left={
              <Bullets
                items={[
                  <>
                    <Tex>{"x^0,\\dots,x^{r-1}"}</Tex> are distinct (else a smaller power would be 1), so the{" "}
                    <Tex>{"|u_s\\rangle"}</Tex> are orthonormal by the roots-of-unity lemma of Lecture 7.
                  </>,
                  <>
                    <Tex>{"U_x"}</Tex> shifts <Tex>{"k\\to k+1"}</Tex>. The <Tex>{"k=r"}</Tex> term equals the <Tex>{"k=0"}</Tex> term
                    because <Tex>{"x^r\\equiv1"}</Tex>, so the sum closes and one factor <Tex>{"e^{2\\pi is/r}"}</Tex> comes out.
                  </>,
                  <>
                    <Tex>{"U_x"}</Tex> has other eigenvectors (the fixed <Tex>{"|y\\rangle"}</Tex> with <Tex>{"y\\ge N"}</Tex>, other
                    orbits), but only states on the orbit of 1 ever appear.
                  </>,
                ]}
              />
            }
            right={
              <Callout variant="idea">
                <Tex>{"\\varphi=s/r"}</Tex>. Phase estimation with <Tex>{"U=U_x"}</Tex> reads phases, so if we could prepare{" "}
                <Tex>{"|u_s\\rangle"}</Tex> we would get <Tex>{"s/r"}</Tex>, which contains <Tex>{"r"}</Tex>. That is the whole idea.
                Everything remaining removes obstacles.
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
      subtitle: "Theorem 8.5: the prettiest step in the course",
      content: (
        <>
          <Formula>{"\\frac{1}{\\sqrt r}\\sum_{s=0}^{r-1}|u_s\\rangle=\\frac1r\\sum_{k}\\Big(\\sum_s e^{-2\\pi isk/r}\\Big)|x^k\\rangle=|1\\rangle"}</Formula>
          <TwoCol
            left={
              <Lead>
                Building one <Tex>{"|u_s\\rangle"}</Tex> needs <Tex>{"r"}</Tex>: how many terms, how fast the phases turn. Each is
                highly entangled and cannot be made. Their uniform superposition is a computational basis state: one{" "}
                <Tex>{"X"}</Tex> gate on the least significant qubit. Every phase cancels against its partners except at{" "}
                <Tex>{"k=0"}</Tex>, where <Tex>{"x^0=1"}</Tex>.
              </Lead>
            }
            right={
              <Callout variant="physics" label="Payoff">
                By Lecture 8, Section 5.4, phase estimation on <Tex>{"|1\\rangle"}</Tex> returns an estimate of{" "}
                <Tex>{"s/r"}</Tex> for <Tex>{"s"}</Tex> uniformly random, each with probability <Tex>{"1/r"}</Tex>, and leaves the
                work register in <Tex>{"|u_s\\rangle"}</Tex>. We never learn which <Tex>{"s"}</Tex>, and never need to: the unknown
                eigenstate became harmless randomness, like the offset <Tex>{"x_0"}</Tex> in Simon.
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
      subtitle: "Where hypothesis B of phase estimation finally holds",
      content: (
        <>
          <Formula>{"U_x^{2^j}|y\\rangle=|x^{2^j}y\\bmod N\\rangle=U_{x^{2^j}}|y\\rangle,\\qquad |z\\rangle|y\\rangle\\mapsto|z\\rangle|x^zy\\bmod N\\rangle"}</Formula>
          <TwoCol
            left={
              <Bullets
                items={[
                  <>
                    <Term>No powers on the quantum side.</Term> <Tex>{"x,x^2,x^4,\\dots"}</Tex> are squared classically in advance,{" "}
                    <Tex>{"O(L^2)"}</Tex> each. Each <Tex>{"C\\text{-}U_x^{2^j}"}</Tex> multiplies by a known constant.
                  </>,
                  <>
                    <Term>Only one input matters.</Term> The whole block only ever sees <Tex>{"|z\\rangle|1\\rangle"}</Tex>, so any
                    unitary that is right on those inputs will do. That freedom is where much current research looks for cheaper
                    circuits.
                  </>,
                  <>
                    <Term>Build it as Lecture 6 said.</Term> Compile the classical multiplier to Toffoli and CNOT, run it on
                    ancillas, copy out, <Term>uncompute</Term>. Then control every gate. <Tex>{"O(L^2)"}</Tex> per multiplication.
                  </>,
                ]}
              />
            }
            right={
              <>
                <Card title="Cost" tone="rose">
                  <TexBlock>{"t=O(L)\\ \\text{multiplications}\\times O(L^2)=O(L^3)\\ \\text{gates}"}</TexBlock>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/85">
                    Not <Tex>{"2^t"}</Tex> calls to <Tex>{"U_x"}</Tex>, as under hypothesis A. This is the exponential advantage
                    over brute force that phase estimation promised.
                  </p>
                </Card>
                <div className="h-3" />
                <Callout variant="warn" label="Uncomputation is not tidiness">
                  Ancillas left holding intermediate results stay entangled with the counting register. The interference the{" "}
                  <Tex>{"\\mathrm{QFT}^\\dagger"}</Tex> needs is destroyed and phase estimation returns noise.
                </Callout>
              </>
            }
          />
        </>
      ),
    },
    {
      id: "circuit",
      block: B8,
      title: "The complete circuit",
      subtitle: "The expensive part is not the one with the famous name",
      content: (
        <TwoCol
          left={
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-left text-sm">
                <thead className="bg-card/60 text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2 font-medium">Component</th>
                    <th className="px-4 py-2 font-medium">Qubits</th>
                    <th className="px-4 py-2 font-medium">Gates</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-border">
                    <td className="px-4 py-2">Counting register</td>
                    <td className="px-4 py-2"><Tex>{"t=2L+O(1)"}</Tex></td>
                    <td className="px-4 py-2 text-muted-foreground">–</td>
                  </tr>
                  <tr className="border-t border-border">
                    <td className="px-4 py-2">Work register</td>
                    <td className="px-4 py-2"><Tex>{"L"}</Tex></td>
                    <td className="px-4 py-2 text-muted-foreground">–</td>
                  </tr>
                  <tr className="border-t border-border">
                    <td className="px-4 py-2">Arithmetic ancillas</td>
                    <td className="px-4 py-2"><Tex>{"O(L)"}</Tex></td>
                    <td className="px-4 py-2 text-muted-foreground">–</td>
                  </tr>
                  <tr className="border-t border-border">
                    <td className="px-4 py-2">Hadamard layer</td>
                    <td className="px-4 py-2 text-muted-foreground">–</td>
                    <td className="px-4 py-2"><Tex>{"O(L)"}</Tex></td>
                  </tr>
                  <tr className="border-t border-border">
                    <td className="px-4 py-2">Modular exponentiation</td>
                    <td className="px-4 py-2 text-muted-foreground">–</td>
                    <td className="px-4 py-2 text-rose"><Tex>{"O(L^3)"}</Tex></td>
                  </tr>
                  <tr className="border-t border-border">
                    <td className="px-4 py-2"><Tex>{"\\mathrm{QFT}^\\dagger"}</Tex></td>
                    <td className="px-4 py-2 text-muted-foreground">–</td>
                    <td className="px-4 py-2"><Tex>{"O(L^2)"}</Tex>, or <Tex>{"O(L\\log L)"}</Tex> approximate</td>
                  </tr>
                  <tr className="border-t border-border bg-card/40 font-medium">
                    <td className="px-4 py-2">Total</td>
                    <td className="px-4 py-2"><Tex>{"O(L)"}</Tex></td>
                    <td className="px-4 py-2"><Tex>{"O(L^3)"}</Tex></td>
                  </tr>
                </tbody>
              </table>
            </div>
          }
          right={
            <>
              <Lead>
                Prepare <Tex>{"|1\\rangle"}</Tex>, apply controlled modular exponentiation, invert the Fourier transform, measure.
                The arithmetic dominates the transform by a factor of <Tex>{"L"}</Tex>.
              </Lead>
              <div className="h-3" />
              <Callout variant="note" label="Still owed">
                This is the cost of one run of the subroutine, not of all of Shor: wrong draws mean repeats, and repeats must not
                cost an exponential. And <Tex>{"t=2L+O(1)"}</Tex> is so far unjustified. Both are Block 9.
              </Callout>
            </>
          }
        />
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
              <Formula>{"\\varphi=a_0+\\cfrac{1}{a_1+\\cfrac{1}{a_2+\\cdots}}=[a_0;a_1,a_2,\\dots]"}</Formula>
              <Bullets
                items={[
                  <>
                    <Tex>{"\\varphi_0=\\varphi"}</Tex>, <Tex>{"a_i=\\lfloor\\varphi_i\\rfloor"}</Tex>,{" "}
                    <Tex>{"\\varphi_{i+1}=1/(\\varphi_i-a_i)"}</Tex>; stop when <Tex>{"\\varphi_i=a_i"}</Tex>. It terminates iff{" "}
                    <Tex>{"\\varphi"}</Tex> is rational.
                  </>,
                  <>
                    <Term>Convergents</Term> <Tex>{"h_i/k_i=[a_0;\\dots,a_i]"}</Tex>:{" "}
                    <Tex>{"h_i=a_ih_{i-1}+h_{i-2}"}</Tex>, <Tex>{"k_i=a_ik_{i-1}+k_{i-2}"}</Tex>, from{" "}
                    <Tex>{"h_{-1}=1,h_{-2}=0,k_{-1}=0,k_{-2}=1"}</Tex>.
                  </>,
                  <>
                    No fraction with a smaller denominator comes closer than a convergent. For a rational input this is Euclid in disguise:{" "}
                    <Tex>{"O(L)"}</Tex> steps, <Tex>{"O(L^3)"}</Tex> operations.
                  </>,
                ]}
              />
            </>
          }
          right={
            <Card title="φ = 341/2048, an 11-bit estimate of 1/6" tone="rose">
              <ul className="flex flex-col gap-1.5 font-mono text-sm leading-relaxed">
                <li>a₀ = 0 → 0/1 = 0.000000</li>
                <li>a₁ = 6 → 1/6 = 0.166667</li>
                <li>a₂ = 170 → 170/1021 = 0.166503</li>
                <li>a₃ = 2 → 341/2048 = 0.166504</li>
              </ul>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                6, 170, 2: the quotients of Euclid on (2048, 341). The second line is the useful one: 1/6 is within{" "}
                <Tex>{"1.6\\times10^{-4}"}</Tex> with denominator 6, and the next convergent gains less than{" "}
                <Tex>{"10^{-6}"}</Tex> for a denominator of 1021. That abrupt jump is the signature of the fraction we want.
              </p>
            </Card>
          }
        />
      ),
    },
    {
      id: "accuracy",
      block: B9,
      title: "How accurate is accurate enough",
      subtitle: "Theorem 9.3, and the size of the counting register",
      content: (
        <>
          <Formula>{"\\Big|\\frac sr-\\varphi\\Big|\\le\\frac{1}{2r^2}\\;\\Longrightarrow\\;\\frac sr\\text{ is a convergent of }\\varphi\\text{, found in }O(L^3)"}</Formula>
          <TwoCol
            left={
              <>
                <Lead>
                  The bound is tight enough that no other fraction with denominator at most <Tex>{"r"}</Tex> satisfies it: the
                  convergent is unambiguous. A classical result of Diophantine approximation, used without proof (Nielsen and
                  Chuang, Theorem A4.16).
                </Lead>
                <p className="mt-3 text-muted-foreground">
                  Without the bound <Tex>{"r<N"}</Tex> this would be hopeless: every real number is close to fractions with every
                  denominator.
                </p>
              </>
            }
            right={
              <Card title="Sizing t" tone="rose">
                <Bullets
                  items={[
                    <>
                      We only know <Tex>{"r<N\\le2^L"}</Tex>, so ask for <Tex>{"|s/r-\\varphi|\\le1/(2N^2)"}</Tex>, implied by{" "}
                      <Tex>{"2^{-(2L+1)}"}</Tex>: <Tex>{"2L+1"}</Tex> correct bits.
                    </>,
                    <>
                      Lecture 8, Theorem 5.2: <Tex>{"n"}</Tex> correct bits with probability <Tex>{"\\ge1-\\epsilon"}</Tex> need{" "}
                      <Tex>{"t=n+\\lceil\\log_2(2+\\tfrac{1}{2\\epsilon})\\rceil"}</Tex>.
                    </>,
                  ]}
                />
                <TexBlock>{"t=2L+1+\\Big\\lceil\\log_2\\Big(2+\\frac{1}{2\\epsilon}\\Big)\\Big\\rceil=2L+O(1)"}</TexBlock>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  Linear in the size of the number: the least one could hope for.
                </p>
              </Card>
            }
          />
        </>
      ),
    },
    {
      id: "order-lab",
      block: B9,
      title: "Run it: measure, expand, check",
      subtitle: "The real outcome distribution, then the classical post-processing",
      content: <OrderFindingLab />,
    },
    {
      id: "failures",
      block: B9,
      title: "Failure modes, and how to detect them",
      subtitle: "Never a wrong answer, only occasionally no answer",
      content: (
        <div className="grid gap-3 md:grid-cols-2">
          <Card title="1 · Poor estimate" tone="amber">
            <p className="text-sm leading-relaxed">
              The best <Tex>{"t"}</Tex>-bit estimate comes with probability <Tex>{"\\ge4/\\pi^2\\approx0.405"}</Tex>; the extra
              qubits in <Tex>{"t"}</Tex> turn the rest into the tunable <Tex>{"\\epsilon"}</Tex>. Not detected directly, but caught
              by the check.
            </p>
          </Card>
          <Card title="2 · s and r share a factor" tone="amber">
            <p className="text-sm leading-relaxed">
              Continued fractions return <Tex>{"s/r"}</Tex> in lowest terms: <Tex>{"s=2,r=6"}</Tex> gives 1/3, so{" "}
              <Tex>{"r'=3"}</Tex>. <Tex>{"s=0"}</Tex> (probability <Tex>{"1/r"}</Tex>) gives nothing. Since{" "}
              <Tex>{"\\phi(r)\\gtrsim r/\\log\\log r"}</Tex>, <Tex>{"O(\\log\\log r)=O(\\log L)"}</Tex> repeats suffice; the lcm of
              the denominators of two runs works with constant probability, so <Tex>{"O(1)"}</Tex>.
            </p>
          </Card>
          <Card title="3 · The check" tone="emerald">
            <p className="text-sm leading-relaxed">
              Test <Tex>{"x^{r'}\\equiv1\\pmod N"}</Tex> classically in <Tex>{"O(L^3)"}</Tex>. It catches both failures above. If it
              fails, keep the same <Tex>{"x"}</Tex> and rerun only the quantum subroutine.
            </p>
          </Card>
          <Card title="4 · Unlucky base" tone="amber">
            <p className="text-sm leading-relaxed">
              <Tex>{"r"}</Tex> odd or <Tex>{"x^{r/2}\\equiv-1"}</Tex>: trivially detected. Draw a new <Tex>{"x"}</Tex>. Probability
              at most 1/2, so <Tex>{"O(1)"}</Tex> draws.
            </p>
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
                <>
                  <Tex>{"L=5"}</Tex>, <Tex>{"t=2L+1=11"}</Tex>, transform dimension 2048. Steps 1 to 3 pass. Draw <Tex>{"x=2"}</Tex>;
                  secretly <Tex>{"r=6"}</Tex>, since <Tex>{"2^6=64=3\\cdot21+1"}</Tex>.
                </>,
                <>
                  Phases <Tex>{"s/6"}</Tex>: only <Tex>{"s=0"}</Tex> and <Tex>{"s=3"}</Tex> are exact in 11 bits. The generic,
                  leaky situation.
                </>,
                <>
                  Measure 341, the nearest 11-bit value to 1/6 (probability about 0.68 given <Tex>{"s=1"}</Tex>). Convergents 0/1,
                  1/6, 170/1021, 341/2048: the last denominator below 21 gives <Tex>{"r'=6"}</Tex>.
                </>,
                <>
                  Check <Tex>{"2^6\\equiv1"}</Tex>. <Tex>{"y=2^3=8\\ne20"}</Tex>. <Tex>{"\\gcd(7,21)=7"}</Tex>,{" "}
                  <Tex>{"\\gcd(9,21)=3"}</Tex>: <Tex>{"21=3\\times7"}</Tex>.
                </>,
              ]}
            />
          }
          right={
            <>
              <Callout variant="warn" label="Instructive failure">
                Measuring 1024 gives <Tex>{"\\varphi=1/2"}</Tex> (<Tex>{"s=3"}</Tex>, <Tex>{"\\gcd(3,6)=3"}</Tex>), so{" "}
                <Tex>{"r'=2"}</Tex>. Check: <Tex>{"2^2=4\\not\\equiv1"}</Tex>. Failure mode 2, caught by the check, at the cost of one
                more run.
              </Callout>
              <div className="h-3" />
              <Callout variant="note" label="Why not 15?">
                Every order mod 15 is 1, 2 or 4: all phases exact, phase estimation certain, continued fractions trivial. It
                exercises none of this block, which is also a reason to be sceptical of demonstrations.
              </Callout>
            </>
          }
        />
      ),
    },
    {
      id: "cost",
      block: B9,
      title: "The cost, and the comparison",
      subtitle: "Super-polynomial, not exponential",
      content: (
        <>
          <Formula>{"T_{\\text{Shor}}(L)=O(L^3)\\quad\\text{or}\\quad O(L^2\\log L\\log\\log L)\\ \\text{with fast multiplication}"}</Formula>
          <TwoCol
            left={
              <Bullets
                items={[
                  <>
                    One run of order finding: <Tex>{"O(L^3)"}</Tex> gates. <Tex>{"O(1)"}</Tex> runs per base on average, and{" "}
                    <Tex>{"O(1)"}</Tex> bases.
                  </>,
                  <>
                    Classical post-processing: continued fractions, the check and the gcds, all polynomial and no larger than the
                    subroutine.
                  </>,
                  <>The quantum subroutine is the dominant cost, even on a quantum computer.</>,
                ]}
              />
            }
            right={
              <Callout variant="idea" label="Against what?">
                Against the number field sieve, <Tex>{"\\exp(c\\,L^{1/3}(\\ln L)^{2/3})"}</Tex>, this is a super-polynomial
                improvement. It is not an exponential improvement over the best classical algorithm, because the sieve is already
                sub-exponential. It is exponential over trial division.
              </Callout>
            }
          />
        </>
      ),
    },
    {
      id: "hsp",
      block: B9,
      title: "The hidden subgroup problem",
      subtitle: "Why all these algorithms look the same",
      content: (
        <>
          <Lead>
            <Tex>{"f:G\\to S"}</Tex> is constant on each coset <Tex>{"g+H"}</Tex> of a hidden subgroup <Tex>{"H"}</Tex> and
            distinct on different cosets. Find <Tex>{"H"}</Tex>. Always the same four steps: superpose over <Tex>{"G"}</Tex>, query{" "}
            <Tex>{"f"}</Tex> once, Fourier transform over <Tex>{"G"}</Tex> so the unknown shift becomes a phase, measure a
            constraint on <Tex>{"H"}</Tex>.
          </Lead>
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
            Abelian <Tex>{"G"}</Tex>: solved. That is the honest statement of what quantum computers are known to be good at.
            Non-abelian: the transform exists but the measurement yields no usable constraint, and no efficient algorithm is
            known. Graph isomorphism is the symmetric-group case; a restricted lattice problem, unique-SVP, reduces to the
            dihedral case (Regev). Lattice-based post-quantum cryptography sits where this technique is not known to reach.
          </Callout>
        </>
      ),
    },
    {
      id: "reality",
      block: B9,
      title: "Reality check",
      subtitle: "Shor has already changed cryptography, and has not yet run on anything",
      content: (
        <div className="grid gap-3 md:grid-cols-3">
          <Card title="The resources" tone="rose">
            <p className="text-sm leading-relaxed">
              <Tex>{"O(L^3)"}</Tex> counts logical gates on a perfect machine: billions in sequence at <Tex>{"L=2048"}</Tex>, none
              allowed to fail. Logical qubits need error correction, which leaves the complexity alone but multiplies the qubit
              count. RSA-2048 estimates: about 20 million noisy qubits for 8 hours (Gidney and Ekerå, 2021), under one million
              (Gidney, 2025). Devices today: about a thousand.
            </p>
          </Card>
          <Card title="Small demos prove little" tone="amber">
            <p className="text-sm leading-relaxed">
              15, 21 and 35 have been “factored” on hardware since 2001. The orders are tiny, often powers of two, and the
              circuits are usually compiled knowing the answer. Smolin, Smith and Vargo (2013) “factored” a 20000-bit number
              with two qubits by choosing it well. Ask what <Tex>{"r"}</Tex> was, and whether the circuit could be built without
              knowing it.
            </p>
          </Card>
          <Card title="It already matters" tone="emerald">
            <p className="text-sm leading-relaxed">
              Harvest now, decrypt later: traffic recorded today can be decrypted once a large machine exists. A bank password
              that changes every few months is safe; diplomatic messages that matter for a decade are not. NIST published its
              first post-quantum standards in August 2024, built on lattices and hashes, and migration is under way.
            </p>
          </Card>
        </div>
      ),
    },
    {
      id: "where-this-leads",
      block: B9,
      title: "What three lectures established",
      subtitle: "The algorithms are finished; the machine is not",
      content: (
        <TwoCol
          left={
            <Bullets
              items={[
                <>
                  A quantum computer can find the period of a function, and so factor integers, in polynomial time. No classical
                  method is known to.
                </>,
                <>
                  The mechanism is neither parallelism nor magic. Encode the whole lookup table of a function you designed, and
                  phase estimation with the Fourier transform reads off a global property: an unknown offset becomes an invisible
                  phase, a hidden period becomes the position of a peak.
                </>,
                <>It only works with cheap read-in and cheap read-out, which is a small class of problems.</>,
              ]}
            />
          }
          right={
            <Callout variant="warn" label="What is not established">
              That any of it can be run. Every circuit here assumed perfect gates and is far too deep for qubits that decohere
              after a few hundred operations. Lecture 10 looks at what noise does and what mitigation can salvage; Lectures 11 to
              13 build quantum error correction, which turns every resource count in this lecture into a much larger one.
            </Callout>
          }
        />
      ),
    },
  ],
}
