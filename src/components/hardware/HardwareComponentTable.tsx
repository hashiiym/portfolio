import type { ProjectComponentItem } from '@/types/project';

interface HardwareComponentTableProps {
  components?: ProjectComponentItem[];
  fallbackList?: string[];
}

export function HardwareComponentTable({
  components = [],
  fallbackList = [],
}: HardwareComponentTableProps) {
  if (components.length > 0) {
    return (
      <div className="case-study-table-scroll">
        <table className="case-study-bom-table">
          <thead>
            <tr>
              <th scope="col">Component</th>
              <th scope="col">Part No.</th>
              <th scope="col">Specification</th>
              <th scope="col">Qty</th>
              <th scope="col">Notes</th>
            </tr>
          </thead>
          <tbody>
            {components.map((comp) => (
              <tr key={comp.id}>
                <td>
                  <div className="font-medium text-white">{comp.name}</div>
                  {comp.category ? (
                    <div className="font-mono text-[11px] text-[#787878] mt-0.5">
                      {comp.category}
                    </div>
                  ) : null}
                </td>
                <td className="font-mono text-xs text-[#aaaaaa] whitespace-nowrap">
                  {comp.partNumber || '—'}
                </td>
                <td className="text-[#c2c2c2]">
                  {comp.specification || '—'}
                </td>
                <td className="font-mono text-xs text-[#aaaaaa] whitespace-nowrap">
                  {comp.quantity || '—'}
                </td>
                <td className="text-xs text-[#9e9e9e]">
                  {comp.notes || '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (fallbackList.length > 0) {
    return (
      <ul className="case-study-bullet-list">
        {fallbackList.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    );
  }

  return null;
}
