import { useMutation } from '@apollo/client'
import MemberAvatar from '@components/CreateProject/MemberAvatar'
import Text from '@components/shared/Text'
import { UserRole } from '@config/model/userRole'
import { TextVariantTypes } from '@constants/textVariants'
import { useUserStore } from '@store/user'
import { Spinner } from '@ui-kitten/components'
import { useCallback } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Pressable, View } from 'react-native'
import Toast from 'react-native-toast-message'

import { CHANGE_TYPE_EXPENSE, ExpenseType } from '@/apollo/queries/expense.schema'
import { UserDto } from '@/apollo/shared/model'
import AcceptIcon from '@/assets/icons/accept.svg'
import RejectIcon from '@/assets/icons/reject.svg'

interface ExpenseFeedContentProps {
  expenseId: string
  price: number
  expenseType?: ExpenseType
  userBy?: UserDto
  refetch?: () => void
}

export const ExpenseFeedContent = ({
  expenseId,
  expenseType,
  price,
  userBy,
  refetch,
}: ExpenseFeedContentProps) => {
  const { t } = useTranslation()
  const role = useUserStore((state) => state.role)

  const [changeType, { loading }] = useMutation(CHANGE_TYPE_EXPENSE)
  const changeExpenseType = useCallback(
    (type: ExpenseType) => {
      changeType({ variables: { id: expenseId, type } })
        .then(() => {
          Toast.show({
            type: 'success',
            text1: t('Expense.changePost.success'),
            position: 'bottom',
          })
          refetch?.()
        })
        .catch((error) => {
          console.error('makePurchased Task', JSON.stringify(error))
          Toast.show({
            type: 'error',
            text1: t('Expense.changePost.error'),
            position: 'bottom',
          })
        })
    },
    [expenseId]
  )
  if (userBy && expenseType !== ExpenseType.TO_DO) {
    return (
      <View className="flex flex-col">
        <Text
          variant={TextVariantTypes.DEFAULT_16}
          className={expenseType === ExpenseType.ACCEPTED ? 'text-green-600' : 'text-red-600'}>
          <Trans
            i18nKey={`Expense.item.type.${expenseType}`}
            components={{ Bold: <Text variant={TextVariantTypes.BOLD_16} /> }}
            values={{
              price: price.toFixed(2),
            }}
          />
        </Text>
        <View className="flex flex-row items-center">
          {userBy.picture && <MemberAvatar medium picture={userBy.picture} />}
          <Text variant={TextVariantTypes.DEFAULT_16}>{userBy.name}</Text>
        </View>
      </View>
    )
  }

  if (role !== UserRole.CLIENT) {
    return (
      <View className="flex flex-col">
        <Text variant={TextVariantTypes.DEFAULT_16}>
          <Trans
            i18nKey="Expense.accepted.owner"
            components={{ Bold: <Text variant={TextVariantTypes.BOLD_16} /> }}
            values={{
              price: price.toFixed(2),
            }}
          />
        </Text>
      </View>
    )
  }
  return (
    <View className="flex flex-col">
      <Text variant={TextVariantTypes.DEFAULT_16}>
        <Trans
          i18nKey="Expense.accepted.title"
          components={{ Bold: <Text variant={TextVariantTypes.BOLD_16} /> }}
          values={{
            price: price.toFixed(2),
          }}
        />
      </Text>
      <View className="my-2 flex flex-row items-center gap-x-4">
        {loading ? (
          <Spinner status="primary" />
        ) : (
          <>
            <Pressable
              className="flex flex-row items-center justify-center"
              onPress={() => changeExpenseType(ExpenseType.ACCEPTED)}>
              <View className="z-2 mr-2 h-[48px] w-[48px] items-center justify-center rounded-full bg-green-600">
                <AcceptIcon />
              </View>
              <View className="z-1 -ml-5 items-center justify-center rounded-[8px] rounded-bl-none rounded-tl-none bg-green-600 px-2 py-2">
                <Text variant={TextVariantTypes.BOLD_10} className="px-2 text-white">
                  {t('Expense.buttons.accept')}
                </Text>
              </View>
            </Pressable>
            <Pressable
              className="flex flex-row items-center justify-center"
              onPress={() => changeExpenseType(ExpenseType.REJECTED)}>
              <View className="z-2 mr-2 h-[48px] w-[48px] items-center justify-center rounded-full bg-red-600">
                <RejectIcon />
              </View>
              <View className="z-1 -ml-5 items-center justify-center rounded-[8px] rounded-bl-none rounded-tl-none bg-red-600 px-2 py-2">
                <Text variant={TextVariantTypes.BOLD_10} className="px-2 text-white">
                  {t('Expense.buttons.reject')}
                </Text>
              </View>
            </Pressable>
          </>
        )}
      </View>
    </View>
  )
}
