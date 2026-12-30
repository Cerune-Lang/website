import type { Entry } from './entry';

export const middle = [
  {
    id: 'hir',
    name: ['HIR（高水準中間表現）', 'HIR (high-level intermediate representation)'],
    role: [
      'ソースの文や式の形を残しながら、変数が指す宣言や式の型を示します。',
      'HIR preserves the form of statements and expressions while linking variables to declarations and expressions to types.',
    ],
    input: ['構文木（AST）と名前や型の解析結果', 'The abstract syntax tree (AST), resolved names and inferred or declared types'],
    output: ['関数と文、各式に付いた番号・型・ソース上の位置', 'Functions, statements and the identifier, type and source location of each expression'],
    cerune: [
      '料金の式 2 + units * 3 を emit-ir で見ると、足し算の右側に掛け算があります。units が i64 型の仮引数を指すことも読み取れます。',
      'In the emit-ir listing for 2 + units * 3, the multiplication is the right operand of the addition. The listing also shows that units refers to an i64 parameter.',
    ],
    source: 'src/ir/mod.rs#L358-L363',
    guide: 'how/ir',
    related: ['ast', 'semantic-analysis', 'node-id', 'lowering'],
    data: true,
  },
  {
    id: 'lowering',
    name: ['低水準化（Lowering）', 'Lowering'],
    role: [
      '式や文をより細かな操作に書き換えて、計算の順序や分岐先を明らかにします。',
      'Lowering translates expressions and statements into simpler operations that spell out the order of evaluation and the destinations of branches.',
    ],
    input: ['型と参照先が決まった HIR', 'HIR with types and names resolved'],
    output: ['関数ごとに命令を基本ブロックにまとめた MIR', 'MIR with instructions grouped into basic blocks for each function'],
    cerune: [
      'Cerune は数量割引の if 文を、個数を 5 と比較する命令と、その結果で行き先を選ぶ分岐に展開します。変換後の MIR を検証してから次の処理に渡します。',
      'For the quantity discount, Cerune turns the if statement into a comparison against 5 and a branch based on the result. It then validates the MIR.',
    ],
    source: 'src/mir/lower.rs#L6-L33',
    guide: 'internals/mir',
    related: ['hir', 'mir', 'bytecode'],
  },
  {
    id: 'mir',
    name: ['MIR（中水準中間表現）', 'MIR (mid-level intermediate representation)'],
    role: [
      '一続きに実行する命令を基本ブロックにまとめ、各命令がどの値を読み、結果をどこに置くかを示します。',
      'MIR groups sequences of instructions into basic blocks and shows which values each instruction reads and where it stores its result.',
    ],
    input: ['HIR の文や式を命令に展開する処理', 'Lowering of HIR statements and expressions into instructions'],
    output: ['型付きの局所変数と一時値、各ブロックの命令と分岐先', 'Typed locals and temporaries, instructions and branch targets for each block'],
    cerune: [
      '料金を求める price(4) では、命令 i3 が個数 4 と単価 3 の積 12 を %4 に入れます。次の i4 が %4 の値に基本料金 2 を足し、合計 14 を %5 に入れます。',
      'In price(4), instruction i3 multiplies the quantity 4 by the unit price 3 and stores 12 in %4. Instruction i4 adds the base charge of 2 to the value in %4 and stores the total of 14 in %5.',
    ],
    source: 'src/mir/mod.rs#L102-L118',
    guide: 'how/ir',
    related: ['lowering', 'basic-block', 'cfg', 'ssa'],
    data: true,
  },
  {
    id: 'basic-block',
    name: ['基本ブロック', 'Basic block'],
    data: true,
    role: [
      '途中で分岐せず、先頭から順に実行する命令のまとまりです。',
      'A basic block is a sequence of instructions with a single entry at the top and no branches in the middle.',
    ],
    input: ['式や文を命令と分岐に展開する処理', 'Lowering expressions and statements into instructions and branches'],
    output: ['命令列と、次の行き先や関数からの復帰を決める終端命令', 'Instructions and a terminator that transfers control or returns from the function'],
    cerune: [
      '数量割引の例では、注文が 4 個のときに bb2 を通ります。bb2 にあるのは bb3 に進む jump だけなので、単価は 3 のままです。',
      'An order for four items takes the path through bb2. Its only instruction is a jump to bb3, so the unit price stays at 3.',
    ],
    source: 'src/mir/mod.rs#L102-L106',
    guide: 'how/flow',
    related: ['mir', 'cfg', 'ssa'],
  },
  {
    id: 'cfg',
    name: ['CFG（制御フローグラフ）', 'CFG (control flow graph)'],
    role: [
      '基本ブロックを点、次に進める経路を矢印で表し、処理がどこで分岐し、合流するかを示します。',
      'A control flow graph uses nodes for basic blocks and arrows for possible transfers between them, showing where paths split and rejoin.',
    ],
    input: ['各基本ブロックの末尾にある分岐やジャンプ', 'Branches and jumps at the ends of basic blocks'],
    output: ['関数内の基本ブロックと各ブロックから進める行き先', 'The basic blocks in a function and the possible successors of each block'],
    cerune: [
      '数量割引の例では、bb0 で個数を調べ、5 個以上なら bb1、それ以外なら bb2 に進みます。二つの経路は料金を計算する bb3 で合流します。',
      'In the discount example, bb0 sends orders of five or more items to bb1 and smaller orders to bb2. The paths rejoin at bb3, where Cerune calculates the total.',
    ],
    source: 'src/mir/mod.rs#L305-L333',
    guide: 'how/flow',
    related: ['basic-block', 'mir', 'ssa'],
    data: true,
  },
  {
    id: 'ssa',
    name: ['SSA（静的単一代入形式）', 'SSA (static single assignment form)'],
    role: [
      '値に付けた名前を関数内の 1 か所だけで定義し、その値を使う命令から定義元をたどれるようにします。',
      'In SSA form, each value name has one definition in its function, so you can trace each use of a value back to its definition.',
    ],
    input: ['MIR の代入命令と制御フロー', 'Assignments and control flow in MIR'],
    output: ['整数・真偽値・浮動小数点数に付けた名前と合流先に渡す引数', 'Names for integer, boolean and floating-point values, and arguments for blocks where paths meet'],
    cerune: [
      '数量割引の例では、合流先 bb3 の引数 v8 が単価を受け取ります。4 個の注文なら v2 の値 3、5 個の注文なら v7 の値 2 です。',
      'In the discount example, block bb3 receives the unit price through its parameter v8. For four items, bb2 passes v2 (3), and for five items, bb1 passes v7 (2).',
    ],
    source: 'src/mir/ssa/mod.rs#L51-L78',
    guide: 'how/flow',
    related: ['mir', 'cfg', 'optimization'],
    data: true,
  },
  {
    id: 'optimization',
    name: ['最適化', 'Optimization'],
    role: [
      'プログラムの振る舞いを保ちながら、実行時の計算を減らすように命令を書き換えます。',
      'Optimization rewrites instructions to reduce the work done at runtime while preserving the program’s behavior.',
    ],
    input: ['SSA 形式のプログラムと選択した最適化パス', 'A program in SSA form and the selected optimization pass'],
    output: ['変換後の SSA と変更の記録', 'The transformed SSA program and a record of the changes'],
    cerune: [
      'emit-mir で --ssa --pass ssa-const-fold-v1 を指定すると、単価を求める 1 + 2 が定数 3 に置き換わります。個数は呼び出し元から受け取るので、個数と単価を掛ける命令は残ります。',
      'With --ssa --pass ssa-const-fold-v1, emit-mir shows the unit price calculation 1 + 2 folded into the constant 3. The multiplication stays in place because the caller supplies the quantity.',
    ],
    source: 'src/mir/ssa/fold.rs#L116-L205',
    guide: 'how/optimization',
    related: ['ssa', 'cfg', 'codegen'],
  },
] satisfies Entry[];
