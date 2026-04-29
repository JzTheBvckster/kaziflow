import { logoutUser } from '@/src/features/auth/actions'

export async function GET() {
  await logoutUser()
}
