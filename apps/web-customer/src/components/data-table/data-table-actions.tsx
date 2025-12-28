import {
  PiTrashDuotone as DeleteIcon,
  PiPencilDuotone as EditIcon,
  PiClockCounterClockwiseDuotone as RestoreIcon,
  PiEyeDuotone as ShowIcon,
} from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

export interface DataTableActionsProps extends React.HTMLAttributes<HTMLDivElement> {
  onEdit?: () => void;
  onView?: () => void;
  onDelete?: () => void;
  onRestore?: () => void;
}

export function DataTableActions({
  onEdit,
  onView,
  onDelete,
  onRestore,
  children,
  className,
  ...props
}: DataTableActionsProps) {
  return (
    <TooltipProvider>
      <div className={cn('flex items-center justify-end gap-2', className)} {...props}>
        {onView && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" className="cursor-pointer" onClick={onView}>
                <ShowIcon size="1rem" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Show</p>
            </TooltipContent>
          </Tooltip>
        )}
        {onEdit && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" className="cursor-pointer" onClick={onEdit}>
                <EditIcon size="1rem" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Edit</p>
            </TooltipContent>
          </Tooltip>
        )}

        {onDelete && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" className="cursor-pointer" onClick={onDelete}>
                <DeleteIcon size="1rem" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Delete</p>
            </TooltipContent>
          </Tooltip>
        )}

        {onRestore && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="icon" onClick={onRestore}>
                <RestoreIcon size="1rem" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Restore</p>
            </TooltipContent>
          </Tooltip>
        )}

        {children}
      </div>
    </TooltipProvider>
  );
}
