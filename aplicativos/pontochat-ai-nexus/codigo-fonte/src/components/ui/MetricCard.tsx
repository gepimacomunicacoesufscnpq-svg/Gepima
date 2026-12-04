import { Card } from './Card';import { Icon, type IconName } from './Icon'
export function MetricCard({icon,value,label,sub}:{icon:IconName;value:string;label:string;sub:string}){return <Card className="metric"><div className="micon"><Icon name={icon}/></div><strong>{value}</strong><span>{label} • {sub}</span></Card>}
