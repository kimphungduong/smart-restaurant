import { AddButton, ExportButton } from '@/components/buttons';
import { Container } from '@/components/container';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export function CategoryTable() {
  // Fake data for demonstration
  const data = [
    { id: 1, number: 1, name: 'Hydrogen', symbol: 'H', mass: 1.008 },
    { id: 2, number: 2, name: 'Helium', symbol: 'He', mass: 4.0026 },
    { id: 3, number: 3, name: 'Lithium', symbol: 'Li', mass: 6.94 },
    { id: 4, number: 4, name: 'Beryllium', symbol: 'Be', mass: 9.0122 },
    { id: 5, number: 5, name: 'Boron', symbol: 'B', mass: 10.81 },
    { id: 6, number: 6, name: 'Carbon', symbol: 'C', mass: 12.011 },
    { id: 7, number: 7, name: 'Nitrogen', symbol: 'N', mass: 14.007 },
    { id: 8, number: 8, name: 'Oxygen', symbol: 'O', mass: 15.999 },
    { id: 9, number: 9, name: 'Fluorine', symbol: 'F', mass: 18.998 },
    { id: 10, number: 10, name: 'Neon', symbol: 'Ne', mass: 20.18 },
  ];

  return (
    <Container
      title="Common atoms"
      description="Some random atomic elements."
      actions={
        <div className="flex gap-2">
          <AddButton size="sm">Add</AddButton>
          <ExportButton size="sm">Export</ExportButton>
        </div>
      }
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Atomic number</TableHead>
            <TableHead>Element name</TableHead>
            <TableHead>Symbol</TableHead>
            <TableHead>Atomic mass</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((row) => (
            <TableRow key={row.id}>
              <TableCell>{row.number}</TableCell>
              <TableCell>{row.name}</TableCell>
              <TableCell>{row.symbol}</TableCell>
              <TableCell>{row.mass}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Container>
  );
}
