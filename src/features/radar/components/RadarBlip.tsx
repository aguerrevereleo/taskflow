import Animated, { useAnimatedProps, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { Circle } from 'react-native-svg';
import { useEffect } from 'react';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type RadarBlipProps = {
  x: number;
  y: number;
  color: string;
  isCompleting: boolean;
  onPress: () => void;
};

const BLIP_RADIUS = 9;

export function RadarBlip({ x, y, color, isCompleting, onPress }: RadarBlipProps) {
  const opacity = useSharedValue(1);
  const scale = useSharedValue(1);

  useEffect(() => {
    if (!isCompleting) return;
    opacity.value = withTiming(0, { duration: 420 });
    scale.value = withSequence(withTiming(1.35, { duration: 180 }), withTiming(0.2, { duration: 240 }));
  }, [isCompleting, opacity, scale]);

  const animatedProps = useAnimatedProps(() => ({
    opacity: opacity.value,
    r: BLIP_RADIUS * scale.value,
  }));

  return (
    <>
      <Circle cx={x} cy={y} r={BLIP_RADIUS + 4} fill={color} opacity={0.18} onPress={onPress} />
      <AnimatedCircle
        cx={x}
        cy={y}
        r={BLIP_RADIUS}
        fill={color}
        stroke="#FFFFFF"
        strokeWidth={2}
        animatedProps={animatedProps}
        onPress={onPress}
      />
    </>
  );
}

export { BLIP_RADIUS };
