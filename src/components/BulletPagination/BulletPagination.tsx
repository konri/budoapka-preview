import React from 'react'
import { View } from 'react-native'

interface PaginationProps {
  selectedIndex: number
  amount: number
}

const BulletPagination: React.FC<PaginationProps> = ({
  selectedIndex,
  amount,
}) => {
  return (
    <View className="flex-row justify-center items-center">
      {Array.from({ length: amount }).map((_, index) => (
        <View
          key={index}
          className={`${
            index === selectedIndex
              ? 'bg-neutral w-3 h-3 rounded-[8px] mx-1'
              : 'border border-neutral w-2 h-2 rounded-[8px] mx-1'
          }`}
        />
      ))}
    </View>
  )
}

export default BulletPagination
