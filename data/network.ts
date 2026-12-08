import type { NetworkNode } from '@/types';

// Root + 48 realistic downlines across 4 levels for Divya Davane
export const NETWORK_ROOT: NetworkNode = {
  id: 'node-you',
  name: 'Divya Davane (You)',
  code: 'DIVYA1023',
  maskedMobile: '+91 98XXXX6789',
  level: 0,
  parentId: null,
  joinedDate: '12 Jan 2026',
  status: 'Active',
  personalOrders: 18,
  earningsForYou: 18200,
  totalDownlines: 48,
  city: 'Pune, MH',
  hasChildren: true,
};

const LEVEL1_NAMES = [
  { id: 'n-l1-1', name: 'Ramesh Patil', code: 'RAM2041', mobile: '+91 97XXXX1223', city: 'Nashik, MH', joined: '14 Feb 2026', orders: 14, earned: 2150 },
  { id: 'n-l1-2', name: 'Sunita Deshmukh', code: 'SUN1098', mobile: '+91 98XXXX3445', city: 'Satara, MH', joined: '22 Feb 2026', orders: 11, earned: 1620 },
  { id: 'n-l1-3', name: 'Vikram Pawar', code: 'VIK4410', mobile: '+91 94XXXX8821', city: 'Indore, MP', joined: '05 Mar 2026', orders: 9, earned: 1230 },
  { id: 'n-l1-4', name: 'Kavita Jadhav', code: 'KAV3319', mobile: '+91 99XXXX7712', city: 'Kolhapur, MH', joined: '19 Mar 2026', orders: 8, earned: 980 },
  { id: 'n-l1-5', name: 'Mahesh Kulkarni', code: 'MAH3012', mobile: '+91 96XXXX4420', city: 'Solapur, MH', joined: '02 Apr 2026', orders: 6, earned: 640 },
  { id: 'n-l1-6', name: 'Ganesh Pawar', code: 'GAN5120', mobile: '+91 95XXXX9011', city: 'Sangli, MH', joined: '15 May 2026', orders: 5, earned: 520 },
];

const L2_FIRST_NAMES = [
  'Prakash Shinde', 'Suresh Kale', 'Deepak More', 'Anita Chavan',
  'Nitin Bhosale', 'Meena Salunkhe', 'Sanjay Gaikwad', 'Priya Thorat',
  'Vijay Mane', 'Ashok Kamble', 'Kiran Sawant', 'Rekha Joshi',
  'Ajay Sawant', 'Swati Gokhale', 'Rajesh Naik', 'Seema Chougule',
  'Yogesh Patwardhan', 'Usha Londhe',
];

const L3_FIRST_NAMES = [
  'Harish Verma', 'Manoj Tiwari', 'Pooja Yadav', 'Dinesh Rathod',
  'Lata Kadam', 'Babanrao Shelke', 'Rohini Jagtap', 'Shankar Mali',
  'Smita Bhoir', 'Nikhil Mahajan', 'Tejal Raut', 'Omkar Deshpande',
  'Arun Waghmare', 'Shobha Phadke', 'Santosh Shirke', 'Varsha Patil',
];

const L4_FIRST_NAMES = [
  'Pankaj Chavhan', 'Neha Korde', 'Kishor Barde', 'Archana Gite',
  'Vilas Gore', 'Sagar Dighe', 'Rupali Taware', 'Mayur Bendre',
];

const CITIES = [
  'Nashik, MH', 'Satara, MH', 'Baramati, MH', 'Kolhapur, MH',
  'Sangli, MH', 'Ahmednagar, MH', 'Jalgaon, MH', 'Indore, MP',
  'Belgaum, KA', 'Solapur, MH',
];

function buildNetworkNodes(): NetworkNode[] {
  const nodes: NetworkNode[] = [];

  // 6 Level 1 nodes
  LEVEL1_NAMES.forEach((p, i) => {
    nodes.push({
      id: p.id,
      name: p.name,
      code: p.code,
      maskedMobile: p.mobile,
      level: 1,
      parentId: 'node-you',
      joinedDate: p.joined,
      status: i === 4 ? 'Suspended' : 'Active',
      personalOrders: p.orders,
      earningsForYou: p.earned,
      totalDownlines: i < 3 ? 11 : 4,
      city: p.city,
      hasChildren: true,
    });
  });

  // 18 Level 2 nodes (3 per L1 parent)
  L2_FIRST_NAMES.forEach((name, idx) => {
    const parent = LEVEL1_NAMES[Math.floor(idx / 3)];
    nodes.push({
      id: `n-l2-${idx + 1}`,
      name,
      code: `AGL2${101 + idx}`,
      maskedMobile: `+91 9${(idx % 8) + 1}XXXX${2100 + idx * 37}`,
      level: 2,
      parentId: parent.id,
      joinedDate: `${String((idx % 25) + 1).padStart(2, '0')} ${idx < 9 ? 'Jun' : 'Jul'} 2026`,
      status: idx === 11 ? 'Suspended' : 'Active',
      personalOrders: (idx % 7) + 2,
      earningsForYou: 180 + (idx % 6) * 95,
      totalDownlines: idx < 8 ? 2 : 0,
      city: CITIES[idx % CITIES.length],
      hasChildren: idx < 8,
    });
  });

  // 16 Level 3 nodes (2 per first 8 L2 nodes)
  L3_FIRST_NAMES.forEach((name, idx) => {
    const parentId = `n-l2-${Math.floor(idx / 2) + 1}`;
    nodes.push({
      id: `n-l3-${idx + 1}`,
      name,
      code: `AGL3${201 + idx}`,
      maskedMobile: `+91 8${(idx % 8) + 1}XXXX${4300 + idx * 29}`,
      level: 3,
      parentId,
      joinedDate: `${String((idx % 24) + 2).padStart(2, '0')} ${idx < 8 ? 'Aug' : 'Sep'} 2026`,
      status: 'Active',
      personalOrders: (idx % 5) + 1,
      earningsForYou: 90 + (idx % 5) * 45,
      totalDownlines: idx < 4 ? 2 : 0,
      city: CITIES[(idx + 3) % CITIES.length],
      hasChildren: idx < 4,
    });
  });

  // 8 Level 4 nodes (2 per first 4 L3 nodes) -> Total 6 + 18 + 16 + 8 = 48 downlines
  L4_FIRST_NAMES.forEach((name, idx) => {
    const parentId = `n-l3-${Math.floor(idx / 2) + 1}`;
    nodes.push({
      id: `n-l4-${idx + 1}`,
      name,
      code: `AGL4${301 + idx}`,
      maskedMobile: `+91 7${(idx % 7) + 2}XXXX${6100 + idx * 41}`,
      level: 4,
      parentId,
      joinedDate: `${String((idx % 20) + 4).padStart(2, '0')} Oct 2026`,
      status: 'Active',
      personalOrders: (idx % 4) + 1,
      earningsForYou: 45 + (idx % 4) * 25,
      totalDownlines: 0,
      city: CITIES[(idx + 5) % CITIES.length],
      hasChildren: false,
    });
  });

  return nodes;
}

export const ALL_NETWORK_NODES: NetworkNode[] = buildNetworkNodes();
