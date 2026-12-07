import ProfileForm from '@/components/ProfileForm'
import { getUser } from '@/lib/auth'
export default async function Page() {
  const user = (await getUser())!
  return <><h1 className="mb-6 text-3xl font-semibold">Profile</h1><ProfileForm email={user.email} name={user.name} /></>
}
