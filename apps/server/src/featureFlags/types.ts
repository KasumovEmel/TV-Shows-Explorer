export type StopFlagSubscription = () => void;

export type FlagSnapshot = Readonly<Record<string, boolean>>;

export type FlagListener = (snapshot: FlagSnapshot) => void;
