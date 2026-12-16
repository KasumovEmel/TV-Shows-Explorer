export type StartChange = () => void;

export type ResolveChange = (isSaved: boolean) => void;

export type RejectChange = (error: Error) => void;
