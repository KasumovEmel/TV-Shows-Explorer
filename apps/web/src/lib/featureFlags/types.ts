export type FeatureFlagSnapshot = Readonly<Record<string, boolean>>;

export type SnapshotListener = (snapshot: FeatureFlagSnapshot) => void;
