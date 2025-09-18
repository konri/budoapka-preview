import { gql } from '@apollo/client'

export const GENERATE_OTP = gql`
  mutation {
    generateAndSendOTP
  }
`
export const ACTIVATE_OTP = gql`
  mutation ActivateWithOTP($otp: String!) {
      activateWithOTP(otp: $otp)
  }
`
