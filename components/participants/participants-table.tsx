import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { EmptyRow } from '@/components/dashboard/empty-row';
import { Loader2, Mail, MoreHorizontal } from 'lucide-react';
import { User } from '@/types/user';
import { getBloodGroupLabel } from '@/config/blood-group';

interface ParticipantsTableProps {
    participants: User[];
    onDeleteParticipant: (participant: User) => void;
    onEditParticipant: (id: string) => void;
    onVerifyEmail: (participant: User) => void;
    isLoading?: boolean;
    isDeleting?: boolean;
}

export function ParticipantsTable({
    participants,
    onDeleteParticipant,
    onEditParticipant,
    onVerifyEmail,
    isLoading = false,
    isDeleting = false,
}: ParticipantsTableProps) {
    return (
        <div
            className={cn(
                'relative transition-opacity',
                isLoading && 'pointer-events-none opacity-50',
            )}
            aria-busy={isLoading}
        >
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Blood Group</TableHead>
                        <TableHead>Notification language</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>City</TableHead>
                        <TableHead>Joined Date</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {participants.map(participant => (
                        <TableRow key={participant.id}>
                            <TableCell className="font-medium">
                                {participant.name}
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-col gap-1.5">
                                    <span>{participant.email}</span>
                                    {participant.emailVerifiedAt == null && (
                                        <span className="inline-flex w-fit items-center gap-1 text-xs text-muted-foreground">
                                            <Mail className="h-3 w-3 shrink-0" />
                                            Unverified email
                                        </span>
                                    )}
                                </div>
                            </TableCell>
                            <TableCell>
                                <Badge variant="outline" dir="ltr">
                                    <span className="latin">
                                        {getBloodGroupLabel(
                                            participant.bloodGroup,
                                        )}
                                    </span>
                                </Badge>
                            </TableCell>
                            <TableCell>
                                {participant.notificationLanguage === 'ar'
                                    ? 'العربية'
                                    : participant.notificationLanguage === 'en'
                                      ? 'English'
                                      : participant.notificationLanguage ===
                                          'fr'
                                        ? 'Français'
                                        : participant.notificationLanguage ||
                                          '—'}
                            </TableCell>
                            <TableCell>{participant.phone || '—'}</TableCell>
                            <TableCell>
                                {participant.city?.name || '—'}
                            </TableCell>
                            <TableCell>
                                {format(
                                    new Date(participant.createdAt),
                                    'MMM d, yyyy',
                                )}
                            </TableCell>
                            <TableCell className="text-right">
                                <DropdownMenu modal={false}>
                                    <DropdownMenuTrigger asChild>
                                        <Button
                                            variant="ghost"
                                            className="h-8 w-8 p-0"
                                            aria-label="Row actions"
                                        >
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuItem
                                            onClick={() =>
                                                onEditParticipant(
                                                    participant.id,
                                                )
                                            }
                                        >
                                            Edit details
                                        </DropdownMenuItem>
                                        {participant.emailVerifiedAt ==
                                            null && (
                                            <DropdownMenuItem
                                                onClick={() =>
                                                    onVerifyEmail(participant)
                                                }
                                            >
                                                Mark email as verified
                                            </DropdownMenuItem>
                                        )}
                                        <DropdownMenuItem
                                            className="text-destructive hover:text-destructive-dark"
                                            onClick={() =>
                                                onDeleteParticipant(participant)
                                            }
                                            disabled={isDeleting}
                                        >
                                            {isDeleting ? (
                                                <>
                                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                    Deleting...
                                                </>
                                            ) : (
                                                'Delete participant'
                                            )}
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                    {participants.length === 0 && (
                        <EmptyRow colSpan={8} empty="No participants yet" />
                    )}
                </TableBody>
            </Table>
        </div>
    );
}
