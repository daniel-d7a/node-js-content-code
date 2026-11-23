export interface UserDto {
  id: number;
  email: string;
  createdAt: string;
}

export interface CollectionDto {
  id: number;
  userId: number;
  title: string;
  cardCount: number;
  createdAt: string;
}

export interface FlashcardDto {
  id: number;
  collectionId: number;
  frontText: string;
  frontImageUrl: string | null;
  backText: string;
  backImageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApiErrorResponse {
  error: string;
  details?: unknown;
}
