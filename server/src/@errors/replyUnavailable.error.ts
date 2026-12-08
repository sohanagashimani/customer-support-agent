export class ReplyUnavailable extends Error {
  constructor(
    public readonly status: 502 | 503 | 504,
    message: string,
    public readonly diagnostics?: Readonly<Record<string, string | number>>,
  ) {
    super(message);
    this.name = 'ReplyUnavailable';
  }
}
