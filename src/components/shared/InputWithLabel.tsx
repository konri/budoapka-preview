import Text from '@components/shared/Text'
import { TextVariantTypes } from '@constants/textVariants'
import React, { useState, forwardRef } from 'react'
import { useTranslation } from 'react-i18next'
import {
    Keyboard,
    Platform,
    Pressable,
    StyleSheet,
    TextInput,
    TextInputProps,
    View,
} from 'react-native'
import Animated from 'react-native-reanimated'

interface InputWithLabelProps extends TextInputProps {
    inputLabel?: string
    iconLeft?: any
    value: string
    handleValueChange: (value: string) => void
    isPassword?: true | undefined
    isNumeric?: true | undefined
    isMultiline?: true | undefined
    required?: true | undefined
    focusable?: boolean
    autoFocus?: boolean
    placeholder?: string
    errorMessage?: string
    keyboardType?: 'default' | 'numeric' | 'email-address' | 'phone-pad' | 'url' | 'number-pad'
    disabled?: boolean
    showErrorMessage?: boolean
    height?: number
    autoCompleteType?: 'email' | 'password' | 'username' | 'off'
    onSubmitEditing?: () => void
    returnKeyType?: 'done' | 'next' | 'go' | 'search' | 'send'
}

const InputWithLabel = forwardRef<TextInput, InputWithLabelProps>(
    (
        {
            iconLeft,
            inputLabel,
            value,
            handleValueChange,
            disabled,
            keyboardType = 'default',
            focusable,
            autoFocus,
            isPassword,
            isNumeric,
            required,
            placeholder,
            autoComplete,
            isMultiline,
            errorMessage,
            showErrorMessage,
            onSubmitEditing,
            autoCompleteType,
            returnKeyType = 'next',
            height = 48,
            ...props
        },
        ref
    ) => {
        const { t } = useTranslation()
        const [shouldHide, setShouldHide] = useState(!!isPassword)
        const [blurred, setBlurred] = useState(false)
        const handleShowHideClick = () => {
            setShouldHide(!shouldHide)
        }

        return (
            <View className="w-full">
                {inputLabel && (
                    <View style={styles.labelContainer}>
                        <Text variant={TextVariantTypes.INPUT_LABEL}>
                            {`${inputLabel}${required ? '*' : ''}`}
                        </Text>
                        {isPassword && (
                            <Pressable onPress={handleShowHideClick} style={styles.showHideText}>
                                <Text variant={TextVariantTypes.NEUTRAL_12}>
                                    {shouldHide
                                        ? t('Settings.ChangePassword.show')
                                        : t('Settings.ChangePassword.hide')}
                                </Text>
                            </Pressable>
                        )}
                    </View>
                )}

                <Animated.View
                    style={[
                        {
                            maxHeight: 150,
                            borderRadius: 8,
                            backgroundColor: '#fff',
                        },
                    ]}>
                    {disabled ? (
                        <View className="h-48px justify-center px-3">
                            <Text variant={TextVariantTypes.NEUTRAL_14}>{placeholder}</Text>
                        </View>
                    ) : (
                        <View style={styles.inputWrapper}>
                            {iconLeft && <View style={styles.iconContainer}>{iconLeft}</View>}
                            <TextInput
                                ref={ref}
                                style={[
                                    styles.input,
                                    {
                                        minHeight: isMultiline ? 100 : 0,
                                        height: isMultiline ? 100 : height,
                                        paddingLeft: iconLeft ? 40 : 4, // Use paddingLeft instead of margin
                                        
                                    },
                                ]}
                                secureTextEntry={shouldHide}
                                autoComplete={autoComplete}
                                keyboardType={isNumeric ? 'numeric' : keyboardType}
                                textContentType={isPassword ? 'password' : 'none'}
                                value={value}
                                onChangeText={(val) => handleValueChange(val)}
                                placeholder={placeholder}
                                placeholderTextColor="#aeaeae"
                                multiline={isMultiline}
                                
                                focusable={focusable}
                                autoFocus={autoFocus}
                                onBlur={() => setBlurred(true)}
                                onSubmitEditing={onSubmitEditing}
                                returnKeyType={returnKeyType}
                                {...props}
                            />
                        </View>
                    )}
                </Animated.View>
                {showErrorMessage && blurred && (
                    <Text variant={TextVariantTypes.ERROR_14}>{errorMessage}</Text>
                )}
            </View>
        )
    }
)

const styles = StyleSheet.create({
    labelContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    showHideText: {
        fontSize: 12,
        marginRight: 8,
    },
    shadowContainer: {
        position: 'relative',
    },
    inputContainer: {
        width: '100%',
        borderRadius: 8,
        overflow: 'hidden',
        position: 'relative',
    },
    input: {
        borderRadius: 8,
        backgroundColor: 'white',
        width: '100%',
        fontSize: 16,
        paddingRight: 8, // Ensure consistent right padding
        
    },
    innerShadowTopLeft: {},
    inputWrapper: {
        flexDirection: 'row',
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        backgroundColor: '#fff',
        position: 'relative', // Ensure proper positioning for absolute icon
    },
    iconContainer: {
        position: 'absolute',
        left: 10,
        top: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 50,
    },
})

export default InputWithLabel
