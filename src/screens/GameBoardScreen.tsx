import React from 'react';
import {
  CardSelectionSource,
  PlayingCardData,
  PrototypeBoardState,
} from '../types/prototype';
import { Table3DGameBoard } from './Table3DGameBoard';

interface GameBoardScreenProps {
  board: PrototypeBoardState;
  largeCardText: boolean;
  onSelectCard: (card: PlayingCardData, source: CardSelectionSource) => void;
  onPlayToCenter: (pileIndex: number) => void;
  onMoveToDoor: (doorIndex: number) => void;
  onDrawCard: () => void;
  onSortHand: () => void;
  onEndTurn: () => void;
  onResetBoard: () => void;
  onRequestExit: () => void;
  onOpenRules: () => void;
  onSimulateOutcome: (winner: 'player' | 'opponent') => void;
  onSwitchToTable3D: () => void;
}

export const GameBoardScreen: React.FC<GameBoardScreenProps> = (props) => {
  return (
    <Table3DGameBoard
      {...props}
      playerName="أحمد"
      playerAvatar="/assets/aistudio/01_profile_avatar_06a9d2b3.png"
      onSwitchToClassic={props.onSwitchToTable3D}
    />
  );
};
