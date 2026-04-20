import React, { forwardRef, useMemo } from 'react';
import { View } from 'react-native';
import GorhomBottomSheet, { BottomSheetBackdrop } from '@gorhom/bottom-sheet';

interface BottomSheetProps {
  children: React.ReactNode;
  snapPoints?: string[];
  onClose?: () => void;
  index?: number;
}

export const BottomSheet = forwardRef<GorhomBottomSheet, BottomSheetProps>(
  ({ children, snapPoints = ['50%', '90%'], onClose, index = -1 }, ref) => {
    const points = useMemo(() => snapPoints, [snapPoints]);

    const renderBackdrop = (props: any) => (
      <BottomSheetBackdrop {...props} disappearsOnIndex={-1} appearsOnIndex={0} />
    );

    return (
      <GorhomBottomSheet
        ref={ref}
        index={index}
        snapPoints={points}
        enablePanDownToClose
        onClose={onClose}
        backdropComponent={renderBackdrop}
        backgroundStyle={{ backgroundColor: '#222222' }}
        handleIndicatorStyle={{ backgroundColor: '#555555' }}
      >
        <View className="flex-1 p-4">
          {children}
        </View>
      </GorhomBottomSheet>
    );
  }
);

BottomSheet.displayName = 'BottomSheet';
