import { accountTypeIds, accountTypeImages } from '@constants/accountType';
import React from 'react';
import { Dimensions, Image } from 'react-native';

import { isMobile } from '@/services/mobile.service';

interface AccountTypeImagesSliderProps {
  visibleItemId: string;
  setIsImageLoaded: (isLoaded: boolean) => void;
}

const AccountTypeImagesSliderDesktop = ({
  visibleItemId,
  setIsImageLoaded,
}: AccountTypeImagesSliderProps) => {
  const { width: windowWidth, height: windowHeight } = Dimensions.get('window');
  const width = isMobile ? windowWidth : 400;
  const height = isMobile ? windowHeight : 400;
  return (
    <Image
      source={accountTypeImages[visibleItemId]}
      style={{
        resizeMode: 'contain',
        width,
        height: height * 0.40,
        zIndex: 10,
      }}
      onLoad={() => setIsImageLoaded(true)}
    />
  );
};

export default AccountTypeImagesSliderDesktop;
