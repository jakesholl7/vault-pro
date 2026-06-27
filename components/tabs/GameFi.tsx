import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

type CoinSide = 'heads' | 'tails';

const GAMES = [
  { id: 'flip', name: 'Coin Flip', desc: '50/50 on-chain flip', emoji: '🪙', live: true },
  { id: 'dice', name: 'Dice Roll', desc: 'Roll 1–6, pick your number', emoji: '🎲', live: false },
  { id: 'slots', name: 'Crypto Slots', desc: '3-reel provably fair slots', emoji: '🎰', live: false },
  { id: 'predict', name: 'Price Predict', desc: 'Bet on ETH up or down', emoji: '📈', live: false },
  { id: 'raffle', name: 'NFT Raffle', desc: 'Weekly NFT giveaways', emoji: '🎟️', live: false },
  { id: 'farm', name: 'Yield Farm', desc: 'Gamified liquidity mining', emoji: '🌾', live: false },
];

const CoinFlip: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [pick, setPick] = useState<CoinSide>('heads');
  const [bet, setBet] = useState('0.01');
  const [result, setResult] = useState<{ side: CoinSide; won: boolean } | null>(null);
  const [flipping, setFlipping] = useState(false);

  const flip = () => {
    setFlipping(true);
    setResult(null);
    setTimeout(() => {
      const side: CoinSide = Math.random() > 0.5 ? 'heads' : 'tails';
      setResult({ side, won: side === pick });
      setFlipping(false);
    }, 1200);
  };

  return (
    <View style={styles.gameContainer}>
      <TouchableOpacity onPress={onBack} style={styles.backBtn}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>
      <Text style={styles.gameTitle}>🪙 Coin Flip</Text>
      <Text style={styles.gameSubtitle}>Provably fair on-chain randomness</Text>

      {/* Coin display */}
      <View style={styles.coinDisplay}>
        {flipping ? (
          <Text style={styles.coinEmoji}>🌀</Text>
        ) : result ? (
          <Text style={styles.coinEmoji}>{result.side === 'heads' ? '👑' : '🔵'}</Text>
        ) : (
          <Text style={styles.coinEmoji}>🪙</Text>
        )}
        {result && (
          <Text style={[styles.resultText, result.won ? styles.winText : styles.loseText]}>
            {result.won ? '✓ You Won!' : '✗ You Lost'}
          </Text>
        )}
      </View>

      {/* Pick side */}
      <Text style={styles.pickLabel}>Pick a side</Text>
      <View style={styles.pickRow}>
        {(['heads', 'tails'] as CoinSide[]).map((side) => (
          <TouchableOpacity
            key={side}
            style={[styles.pickBtn, pick === side && styles.pickBtnActive]}
            onPress={() => setPick(side)}
          >
            <Text style={styles.pickEmoji}>{side === 'heads' ? '👑' : '🔵'}</Text>
            <Text style={[styles.pickText, pick === side && styles.pickTextActive]}>
              {side.charAt(0).toUpperCase() + side.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Bet amount */}
      <Text style={styles.pickLabel}>Bet Amount</Text>
      <View style={styles.betRow}>
        {['0.01', '0.05', '0.1', '0.5'].map((b) => (
          <TouchableOpacity
            key={b}
            style={[styles.betPill, bet === b && styles.betPillActive]}
            onPress={() => setBet(b)}
          >
            <Text style={[styles.betText, bet === b && styles.betTextActive]}>
              {b} ETH
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.flipBtn, flipping && styles.flipBtnDisabled]}
        onPress={flip}
        disabled={flipping}
      >
        <Text style={styles.flipBtnText}>
          {flipping ? 'Flipping...' : `Flip for ${bet} ETH`}
        </Text>
      </TouchableOpacity>

      <Text style={styles.disclaimer}>
        ⚠️  Demo mode — connect wallet to play on-chain
      </Text>
    </View>
  );
};

const GameFi: React.FC = () => {
  const [activeGame, setActiveGame] = useState<string | null>(null);

  if (activeGame === 'flip') return <CoinFlip onBack={() => setActiveGame(null)} />;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <Text style={styles.title}>GameFi</Text>
      <Text style={styles.subtitle}>Provably fair · On-chain · Non-custodial</Text>

      {/* Stats bar */}
      <View style={styles.statsBar}>
        <View style={styles.statItem}>
          <Text style={styles.statValue}>$0</Text>
          <Text style={styles.statLabel}>Won</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={styles.statValue}>0</Text>
          <Text style={styles.statLabel}>Games</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: '#00E676' }]}>—%</Text>
          <Text style={styles.statLabel}>Win rate</Text>
        </View>
      </View>

      {/* Game grid */}
      <View style={styles.grid}>
        {GAMES.map((game) => (
          <TouchableOpacity
            key={game.id}
            style={[styles.gameCard, !game.live && styles.gameCardDisabled]}
            onPress={() => game.live && setActiveGame(game.id)}
            activeOpacity={game.live ? 0.7 : 1}
          >
            <Text style={styles.gameEmoji}>{game.emoji}</Text>
            <Text style={styles.gameName}>{game.name}</Text>
            <Text style={styles.gameDesc}>{game.desc}</Text>
            {game.live ? (
              <View style={styles.liveBadge}>
                <Text style={styles.liveBadgeText}>LIVE</Text>
              </View>
            ) : (
              <View style={styles.soonBadge}>
                <Text style={styles.soonBadgeText}>SOON</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#0A0A0F' },
  content: { padding: 20, paddingBottom: 120 },
  title: { fontSize: 24, color: '#FFF', fontWeight: '700', marginBottom: 4 },
  subtitle: { fontSize: 13, color: '#8B8BA7', marginBottom: 20 },
  statsBar: {
    flexDirection: 'row',
    backgroundColor: '#12121A',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#2A2A3A',
    justifyContent: 'space-around',
  },
  statItem: { alignItems: 'center' },
  statValue: { color: '#FFF', fontWeight: '700', fontSize: 18 },
  statLabel: { color: '#8B8BA7', fontSize: 12, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: '#2A2A3A' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  gameCard: {
    width: '47%',
    backgroundColor: '#12121A',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#2A2A3A',
    alignItems: 'flex-start',
  },
  gameCardDisabled: { opacity: 0.5 },
  gameEmoji: { fontSize: 32, marginBottom: 10 },
  gameName: { color: '#FFF', fontWeight: '700', fontSize: 14, marginBottom: 4 },
  gameDesc: { color: '#8B8BA7', fontSize: 11, marginBottom: 10 },
  liveBadge: {
    backgroundColor: '#00E67620',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  liveBadgeText: { color: '#00E676', fontSize: 10, fontWeight: '700' },
  soonBadge: {
    backgroundColor: '#6C63FF20',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  soonBadgeText: { color: '#6C63FF', fontSize: 10, fontWeight: '700' },

  // Coin flip game
  gameContainer: { flex: 1, backgroundColor: '#0A0A0F', padding: 20, paddingBottom: 120 },
  backBtn: { marginBottom: 16 },
  backText: { color: '#6C63FF', fontSize: 15 },
  gameTitle: { fontSize: 28, color: '#FFF', fontWeight: '700', marginBottom: 4 },
  gameSubtitle: { color: '#8B8BA7', fontSize: 13, marginBottom: 32 },
  coinDisplay: { alignItems: 'center', marginBottom: 32 },
  coinEmoji: { fontSize: 80 },
  resultText: { fontSize: 22, fontWeight: '700', marginTop: 16 },
  winText: { color: '#00E676' },
  loseText: { color: '#FF5252' },
  pickLabel: { color: '#8B8BA7', fontSize: 12, fontWeight: '600', marginBottom: 10, letterSpacing: 1 },
  pickRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  pickBtn: {
    flex: 1,
    backgroundColor: '#12121A',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#2A2A3A',
  },
  pickBtnActive: { borderColor: '#6C63FF', backgroundColor: '#1E1E3F' },
  pickEmoji: { fontSize: 28, marginBottom: 6 },
  pickText: { color: '#8B8BA7', fontWeight: '600' },
  pickTextActive: { color: '#FFF' },
  betRow: { flexDirection: 'row', gap: 8, marginBottom: 28, flexWrap: 'wrap' },
  betPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#12121A',
    borderWidth: 1,
    borderColor: '#2A2A3A',
  },
  betPillActive: { backgroundColor: '#6C63FF', borderColor: '#6C63FF' },
  betText: { color: '#8B8BA7', fontSize: 13 },
  betTextActive: { color: '#FFF', fontWeight: '700' },
  flipBtn: {
    backgroundColor: '#6C63FF',
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    marginBottom: 16,
  },
  flipBtnDisabled: { opacity: 0.5 },
  flipBtnText: { color: '#FFF', fontWeight: '700', fontSize: 16 },
  disclaimer: { color: '#555', fontSize: 12, textAlign: 'center' },
});

export default GameFi;
