import { gql } from '@apollo/client'

export const CHANGE_LANG = gql`
  mutation changeLang($code: LanguageCode!) {
    changeLang(data: { code: $code }) {
      id
    }
  }
`

export const CREATE_FEEDBACK = gql`
  mutation createFeedback($comment: String!, $topic: String, $email: String) {
    createFeedback(data: { comment: $comment, topic: $topic, email: $email }) {
      comment
      topic
    }
  }
`
