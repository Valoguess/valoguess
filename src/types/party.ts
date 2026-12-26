export interface PartyMember {
  id: string;
  name: string;
  socketId?: string;
  banner?: string;
  tagline?: string;
  image?: string;
}

export interface Party {
  id: string;
  leaderId: string;
  members: PartyMember[];
  selectedMode?: "GUESS_AGENT" | "CALLOUTS" | "THIRD_WHEEL";
  seriesScore?: Record<string, number>;
}

export type SentPartyInvite = {
  friendId: string;
  friendName: string;
  friendAvatar: string;
  partyId: string;
  roomId?: string;
  sentAt: number;
};

export type IncomingPartyInvite = {
  id: string;
  inviteId?: string;
  partyId: string;
  roomId?: string;
  sender: {
    id: string;
    name: string;
    username?: string;
    avatar?: string;
  };
  sentAt?: number;
};

