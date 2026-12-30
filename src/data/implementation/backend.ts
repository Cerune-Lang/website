import type { Entry } from './entry';

export const backend = [
  {
    id: 'codegen',
    name: ['Codegen（コード生成）', 'Codegen (code generation)'],
    role: [
      '中間表現に書かれた計算や分岐を、出力先に合った命令やソースコードに変換します。',
      'Code generation translates calculations and branches in an intermediate representation into instructions or source code for a chosen target.',
    ],
    input: ['中間表現と出力先の指定', 'An intermediate representation and a target'],
    output: ['対象の命令列やソースコード', 'Instructions or source code for the target'],
    cerune: [
      'Cerune は HIR から直接 C（emit-c）、LLVM IR（emit-llvm）、QBE IL（emit-qbe）、WebAssembly テキスト（WAT、emit-wat）を生成できます。x86-64 の命令を作るときは、HIR を MIR、LIR の順に変換します。',
      'Cerune can generate C (emit-c), LLVM IR (emit-llvm), QBE IL (emit-qbe) or WebAssembly text (WAT, emit-wat) directly from HIR. To generate x86-64 instructions, Cerune first converts HIR to MIR and then to LIR.',
    ],
    source: 'src/backend_cli.rs#L166-L205',
    guide: 'cli/overview',
    related: ['hir', 'lir', 'gpu'],
  },
  {
    id: 'lir',
    name: ['LIR（低水準中間表現）', 'LIR (low-level intermediate representation)'],
    data: true,
    role: [
      'CPU の命令を選ぶために、値を置く場所や関数に引数を渡す手順を表します。',
      'LIR describes where values go and how functions receive arguments so the compiler can select CPU instructions.',
    ],
    input: ['MIR と対象の CPU・OS', 'MIR and the target CPU and operating system'],
    output: ['レジスタの操作、スタック上の配置、関数呼び出し', 'Register operations, stack layout and function calls'],
    cerune: [
      'i64 型の引数を 7 個取る関数を emit-lir で調べると、Linux x86-64 では 7 個目を、Windows x64 では 5〜7 個目をスタックで受け取ることが分かります。--ssa を指定すると、SSA の値の受け渡しを MIR のコピー命令で表してから LIR を作ります。',
      'For a function taking seven i64 arguments, emit-lir shows the seventh on the stack on x86-64 Linux and the last three on x64 Windows. With --ssa, Cerune converts transfers of SSA values into MIR copies before producing LIR.',
    ],
    source: 'src/native_build/generate.rs#L184-L227',
    guide: 'internals/lir-native',
    related: ['mir', 'ssa', 'machine-code'],
  },
  {
    id: 'machine-code',
    name: ['機械語', 'Machine code'],
    data: true,
    role: [
      '足し算や分岐などの命令を、CPU が直接読み取って実行できるバイト列で表します。',
      'Machine code represents instructions such as addition and branching as bytes that a CPU can read and execute directly.',
    ],
    input: ['コンパイラが選んだ CPU 命令', 'CPU instructions selected by the compiler'],
    output: ['操作の種類、使うレジスタや定数を表すビット列', 'Bits identifying the operation and its operands, such as registers or constants'],
    cerune: [
      'たとえば i64 の掛け算には x86-64 の整数乗算命令を使います。emit-asm では imulq と表示され、emit-obj ではこの命令を表すバイト列がファイルに入ります。',
      'For example, Cerune selects an x86-64 integer multiply instruction for i64 multiplication. You can read it as imulq in the emit-asm listing and find its encoded bytes in the file produced by emit-obj.',
    ],
    source: 'src/codegen/x86_64/emit.rs#L1375-L1385',
    guide: 'how/code-generation',
    related: ['lir', 'assembler', 'object'],
  },
  {
    id: 'assembler',
    name: ['アセンブラ', 'Assembler'],
    role: [
      '命令を機械語に変換し、関数名やデータの参照先とともにオブジェクトファイルにまとめます。',
      'An assembler encodes instructions as machine code and records them in an object file along with symbols and references to data.',
    ],
    input: ['命令とその引数、ラベル、データ', 'Instructions and their operands, labels and data'],
    output: ['機械語とデータを収めたオブジェクトファイル', 'An object file containing machine code and data'],
    cerune: [
      'Cerune は x86-64 の命令列を組み込みのアセンブラ SASHIMI に渡します。SASHIMI は同じ命令列から、emit-asm ではアセンブリのテキストを、emit-obj では直接オブジェクトファイルを作ります。',
      'Cerune passes x86-64 instructions to its built-in assembler, SASHIMI. From the same instructions, SASHIMI renders assembly text for emit-asm or builds an object file directly for emit-obj.',
    ],
    source: 'src/codegen/x86_64/program.rs#L50-L58',
    guide: 'internals/lir-native',
    related: ['machine-code', 'object', 'linker'],
  },
  {
    id: 'object',
    name: ['オブジェクトファイル', 'Object file'],
    data: true,
    role: [
      'コンパイルしたコードとデータを、リンカーがほかのファイルの関数や変数と結び付けられる形で保存します。',
      'An object file stores compiled code and data so the linker can connect them to functions and variables in other files.',
    ],
    input: ['アセンブラ（Cerune では SASHIMI）', 'An assembler (SASHIMI in Cerune)'],
    output: ['機械語、データ、シンボル名、参照先を埋める位置を示す再配置情報', 'Machine code, data, symbol names and relocation records showing where to fill in references'],
    cerune: [
      'emit-obj は --target で選んだ OS に合わせて、Linux x86-64 用の ELF64 または Windows x64 用の COFF ファイルを作ります。保存先は -o で指定します。',
      'For emit-obj, the --target option selects ELF64 for x86-64 Linux or COFF for x64 Windows. Use -o to name the output file.',
    ],
    source: 'src/main.rs#L383-L413',
    guide: 'how/linking',
    related: ['assembler', 'machine-code', 'linker'],
  },
  {
    id: 'linker',
    name: ['リンカー', 'Linker'],
    role: [
      '関数や変数の名前に対応する定義を探し、呼び出し先やデータの参照先を調整して実行ファイルなどを作ります。',
      'A linker finds definitions for named functions and variables and adjusts references to them to produce an executable or a library.',
    ],
    input: ['オブジェクトファイルとライブラリ', 'Object files and libraries'],
    output: ['実行ファイルや共有ライブラリ', 'An executable or a shared library'],
    cerune: [
      'build native は --linker で指定した Clang を通して、program.o と必要なライブラリをリンクします。実行ファイル名は Linux では program、Windows では program.exe です。',
      'The build native command uses the Clang driver specified by --linker to link program.o with the required libraries. The executable is named program on Linux and program.exe on Windows.',
    ],
    source: 'src/native_build/link.rs#L22-L68',
    guide: 'how/linking',
    related: ['object', 'runtime'],
  },
  {
    id: 'gpu',
    name: ['GPU による並列計算', 'Parallel computation on the GPU'],
    role: [
      'GPU は配列の多くの要素に対して同じ計算を並列に実行できます。',
      'A GPU can apply the same calculation to many array elements in parallel.',
    ],
    input: ['各要素に適用する関数と同じ長さの入力配列', 'A function to apply to each element and input arrays of equal length'],
    output: ['入力と同じ順序で並んだ計算結果の配列', 'An array of results in input order'],
    cerune: [
      'emit-wgsl は選んだ関数の SSA から GPU 用のコードを WGSL で生成します。compute は既定で CPU を使い、対応する環境では --backend compare で CPU と GPU の結果を要素ごとに照合できます。',
      'The emit-wgsl command translates the selected function from SSA into WGSL code for the GPU. The compute command runs on the CPU by default, and on supported systems its --backend compare mode checks CPU and GPU results element by element.',
    ],
    source: 'src/compute_cli.rs#L124-L148',
    guide: 'guide/compute',
    related: ['ssa', 'codegen', 'observe'],
  },
] satisfies Entry[];
