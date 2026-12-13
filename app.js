import React, { useRef, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, Dimensions, FlatList,
  TouchableOpacity, StatusBar, SafeAreaView,
} from 'react-native';
import { Video, ResizeMode } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

const VIDEOS = [
  {
    id: '1',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    username: '@dancer_kate',
    caption: 'New trend 🔥 #fyp #dance',
    likes: 128400, comments: 3200, shares: 890,
    song: 'Original Sound - dancer_kate',
  },
  {
    id: '2',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    username: '@travel_mike',
    caption: 'Sunset in Bali 🌅',
    likes: 89200, comments: 1100, shares: 400,
    song: 'Golden Hour - JVKE',
  },
  {
    id: '3',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    username: '@funny_bob',
    caption: 'Wait for it 😂 #comedy',
    likes: 302100, comments: 8900, shares: 12000,
    song: 'Funny Background - Unknown',
  },
];

function formatCount(n) {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  return n.toString();
}

function VideoItem({ item, isActive }) {
  const videoRef = useRef(null);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(item.likes);
  const [paused, setPaused] = useState(false);

  const toggleLike = () => {
    setLiked(!liked);
    setLikeCount(liked ? likeCount - 1 : likeCount + 1);
  };

  const togglePlay = async () => {
    if (!videoRef.current) return;
    const status = await videoRef.current.getStatusAsync();
    if (status.isPlaying) { await videoRef.current.pauseAsync(); setPaused(true); }
    else { await videoRef.current.playAsync(); setPaused(false); }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity activeOpacity={1} onPress={togglePlay} style={StyleSheet.absoluteFill}>
        <Video
          ref={videoRef}
          source={{ uri: item.url }}
          style={StyleSheet.absoluteFill}
          resizeMode={ResizeMode.COVER}
          isLooping
          shouldPlay={isActive}
          isMuted={false}
        />
      </TouchableOpacity>

      {/* Pause icon overlay */}
      {paused && (
        <View style={styles.pauseOverlay} pointerEvents="none">
          <Ionicons name="play" size={80} color="rgba(255,255,255,0.7)" />
        </View>
      )}

      {/* Bottom-left info */}
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.7)']}
        style={styles.bottomGradient}
      >
        <Text style={styles.username}>{item.username}</Text>
        <Text style={styles.caption}>{item.caption}</Text>
        <View style={styles.songRow}>
          <Ionicons name="musical-notes" size={14} color="#fff" />
          <Text style={styles.song}>{item.song}</Text>
        </View>
      </LinearGradient>

      {/* Right-side actions */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn} onPress={toggleLike}>
          <Ionicons name={liked ? 'heart' : 'heart-outline'} size={38} color={liked ? '#fe2c55' : '#fff'} />
          <Text style={styles.actionText}>{formatCount(likeCount)}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn}>
          <Ionicons name="chatbubble-ellipses" size={34} color="#fff" />
          <Text style={styles.actionText}>{formatCount(item.comments)}</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionBtn}>
          <Ionicons name="arrow-redo" size={34} color="#fff" />
          <Text style={styles.actionText}>{formatCount(item.shares)}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function App() {
  const [activeIndex, setActiveIndex] = useState(0);
  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 80 }).current;

  const onViewableItemsChanged = useCallback(({ viewableItems }) => {
    if (viewableItems.length > 0) setActiveIndex(viewableItems[0].index);
  }, []);

  const viewabilityConfigCallbackPairs = useRef([
    { viewabilityConfig, onViewableItemsChanged },
  ]).current;

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar barStyle="light-content" />
      <FlatList
        data={VIDEOS}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <VideoItem item={item} isActive={index === activeIndex} />
        )}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={SCREEN_HEIGHT}
        decelerationRate="fast"
        viewabilityConfigCallbackPairs={viewabilityConfigCallbackPairs}
        getItemLayout={(_, index) => ({
          length: SCREEN_HEIGHT, offset: SCREEN_HEIGHT * index, index,
        })}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  container: { height: SCREEN_HEIGHT, width: SCREEN_WIDTH, backgroundColor: '#000' },
  pauseOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center', alignItems: 'center',
  },
  bottomGradient: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: 16, paddingBottom: 24, paddingTop: 60,
  },
  username: { color: '#fff', fontWeight: '700', fontSize: 16, marginBottom: 6 },
  caption: { color: '#fff', fontSize: 14, marginBottom: 8, lineHeight: 18 },
  songRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  song: { color: '#fff', fontSize: 13 },
  actions: {
    position: 'absolute', right: 12, bottom: 100,
    alignItems: 'center', gap: 18,
  },
  actionBtn: { alignItems: 'center' },
  actionText: { color: '#fff', fontSize: 12, fontWeight: '600', marginTop: 2 },
});