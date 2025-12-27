import { AuthLeftSide } from './left-side';
import { AuthRightSide } from './right-side';

export function AuthLayout() {
  return (
    <div className="min-h-screen w-full flex bg-background">
      <AuthLeftSide />
      <AuthRightSide />
    </div>
  );
}
