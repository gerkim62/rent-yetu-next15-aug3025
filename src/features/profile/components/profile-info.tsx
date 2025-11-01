import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { formatDate } from "@/lib/format";
import { Calendar, Shield, Pencil } from "lucide-react";
import { EditProfileForm } from "./edit-profile-form";
import { Button } from "@/components/ui/button";

interface User {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  createdAt: Date;
}

interface ProfileInfoProps {
  user: User;
}

export function ProfileInfo({ user }: ProfileInfoProps) {
  const initials =
    user.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase())
      .join("") || "?";

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Profile Information</CardTitle>
            <CardDescription>
              Your account details and verification status
            </CardDescription>
          </div>
          <EditProfileForm currentName={user.name}>
            <Button variant="outline" size="sm">
              <Pencil className="size-4 mr-2" />
              Edit Profile
            </Button>
          </EditProfileForm>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Avatar and Basic Info */}
        <div className="flex items-center gap-4">
          <Avatar className="size-20">
            {user.image && <AvatarImage src={user.image} alt={user.name} />}
            <AvatarFallback className="text-2xl">{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h2 className="text-2xl font-semibold">{user.name}</h2>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            {user.emailVerified && (
              <div className="flex items-center gap-1 mt-1">
                <Shield className="size-3 text-primary" />
                <span className="text-xs text-primary">Email Verified</span>
              </div>
            )}
          </div>
        </div>

        <Separator />

        {/* User Details */}
        <div
          className="space-y-4
          grid grid-cols-1 md:grid-cols-2 gap-6"
        >
       

          <div className="grid gap-2">
            <Label className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="size-4" />
              Member Since
            </Label>
            <p className="text-sm px-3 py-2 bg-muted rounded-md w-max">
              {formatDate(user.createdAt)}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
