export interface StoryIR {
  kind: 'StoryIR';
  id: string;
  metadata: Record<string, string>;
  sourceMap: NodeSourceMap[];
}

export interface NarrativeIR {
  kind: 'NarrativeIR';
  id: string;
  scenes: SceneIR[];
  sourceMap: NodeSourceMap[];
}

export interface SceneIR {
  id: string;
  index: number;
  range: Range;
}

export interface NodeSourceMap {
  kind: string;
  id?: string;
  range: Range;
}

export interface Range {
  start: Position;
  end: Position;
}

export interface Position {
  line: number;
  column: number;
}
