// Relationship Types
const RelationshipTypes = {
  Parent: 1,
  Child: 2,
  Spouse: 3,
  Sibling: 4,
  Grandparent: 5,
  Grandchild: 6,
  Uncle: 7,
  Aunt: 8,
  Nephew: 9,
  Niece: 10,
  Cousin: 11,
  ParentInLaw: 12
};

interface Child {
  id: string;
  name: string;
  image: string;
  isMember: boolean;
}

interface Member {
  id: string;
  name: string;
  image: string;
  relationToOwner: string;
  relationTypeToOwner: number;
  children: Child[];
}

interface Owner {
  id: string;
  name: string;
  image: string;
}

interface FamilyData {
  owner: Owner;
  members: Member[];
}

interface TreeNode {
  id: string;
  name: string;
  image: string;
  relation?: string;
  isOwner?: boolean;
  children: Child[];
  member?: Member;
  x?: number;
  y?: number;
  parentId?: string;
}

interface TreeConnection {
  from: string;
  to: string;
  type: 'parent' | 'spouse' | 'sibling';
}

interface GenerationRow {
  label: string;
  nodes: TreeNode[];
  y: number;
}

export function calculateTreeLayout(data: FamilyData): {
  nodes: TreeNode[];
  connections: TreeConnection[];
  generations: GenerationRow[]
} {
  const NODE_SPACING_X = 180;
  const NODE_SPACING_Y = 220;
  const START_Y = 100;

  const allNodes: TreeNode[] = [];
  const connections: TreeConnection[] = [];
  const generations: GenerationRow[] = [];

  // Helper: Get relationship string from type number
  const getRelationString = (type: number): string => {
    const entry = Object.entries(RelationshipTypes).find(([key, val]) => val === type);
    return entry ? entry[0] : 'Unknown';
  };

  // Helper: Create node with positioning
  const createNode = (member: any, x: number, y: number, isOwner = false): TreeNode => ({
    id: member.id,
    name: member.name,
    image: member.image,
    relation: member.relationToOwner || (isOwner ? 'You' : ''),
    isOwner,
    children: member.children || [],
    member: isOwner ? undefined : member,
    x,
    y
  });

  // *** GENERATION 1: Grandparents ***
  const grandparents = data.members.filter(m =>
    m.relationTypeToOwner === RelationshipTypes.Grandparent
  );

  if (grandparents.length > 0) {
    const genY = START_Y;
    const startX = -(grandparents.length - 1) * NODE_SPACING_X / 2;

    const nodes = grandparents.map((m, i) =>
      createNode(m, startX + i * NODE_SPACING_X, genY)
    );

    allNodes.push(...nodes);
    generations.push({ label: 'Grandparents', nodes, y: genY });
  }

  // *** GENERATION 2: Parents & In-Laws & Uncles/Aunts ***
  const parents = data.members.filter(m =>
    m.relationTypeToOwner === RelationshipTypes.Parent ||
    m.relationTypeToOwner === RelationshipTypes.ParentInLaw
  );

  const unclesAunts = data.members.filter(m =>
    m.relationTypeToOwner === RelationshipTypes.Uncle ||
    m.relationTypeToOwner === RelationshipTypes.Aunt
  );

  const generation2 = [...parents, ...unclesAunts];

  if (generation2.length > 0) {
    const genY = START_Y + NODE_SPACING_Y;
    const startX = -(generation2.length - 1) * NODE_SPACING_X / 2;

    const nodes = generation2.map((m, i) =>
      createNode(m, startX + i * NODE_SPACING_X, genY)
    );

    allNodes.push(...nodes);
    generations.push({ label: 'Parents Generation', nodes, y: genY });
  }

  // *** GENERATION 3: Owner + Siblings + Spouses + Cousins ***
  const siblings = data.members.filter(m =>
    m.relationTypeToOwner === RelationshipTypes.Sibling
  );

  const spouses = data.members.filter(m =>
    m.relationTypeToOwner === RelationshipTypes.Spouse
  );

  const cousins = data.members.filter(m =>
    m.relationTypeToOwner === RelationshipTypes.Cousin
  );

  // Build generation 3 array
  const generation3Array = [
    ...siblings,
    { // Owner as pseudo-member
      ...data.owner,
      relationToOwner: 'You',
      relationTypeToOwner: 0,
      children: [] // Will be populated from child members
    },
    ...spouses,
    ...cousins
  ];

  const genY = START_Y + NODE_SPACING_Y * 2;
  const startX = -(generation3Array.length - 1) * NODE_SPACING_X / 2;

  const generation3Nodes = generation3Array.map((m, i) =>
    createNode(m, startX + i * NODE_SPACING_Y, genY, m.id === data.owner.id)
  );

  allNodes.push(...generation3Nodes);
  generations.push({ label: 'Your Generation', nodes: generation3Nodes, y: genY });

  // *** GENERATION 4: Children ***
  const childMembers = data.members.filter(m =>
    m.relationTypeToOwner === RelationshipTypes.Child
  );

  const nephewNieces = data.members.filter(m =>
    m.relationTypeToOwner === RelationshipTypes.Nephew ||
    m.relationTypeToOwner === RelationshipTypes.Niece
  );

  const grandchildren = data.members.filter(m =>
    m.relationTypeToOwner === RelationshipTypes.Grandchild
  );

  // Collect children from ALL nodes (including owner and siblings)
  const allChildren: Array<Child & { parentId: string }> = [];

  // Owner's children (from child members)
  childMembers.forEach(childMember => {
    const ownerNode = generation3Nodes.find(n => n.isOwner);
    if (ownerNode) {
      allChildren.push({
        id: childMember.id,
        name: childMember.name,
        image: childMember.image,
        isMember: true,
        parentId: data.owner.id
      });
    }
  });

  // Siblings' children (nieces/nephews)
  siblings.forEach(sibling => {
    sibling.children.forEach(child => {
      allChildren.push({
        ...child,
        parentId: sibling.id
      });
    });
  });

  // Children from nephews/nieces (great-nieces/nephews)
  nephewNieces.forEach(nn => {
    nn.children.forEach(child => {
      allChildren.push({
        ...child,
        parentId: nn.id
      });
    });
  });

  // Remove duplicates
  const uniqueChildren = Array.from(
    new Map(allChildren.map(c => [c.id, c])).values()
  );

  if (uniqueChildren.length > 0) {
    const childrenGenY = START_Y + NODE_SPACING_Y * 3;
    const childrenStartX = -(uniqueChildren.length - 1) * NODE_SPACING_X / 2;

    const childNodes = uniqueChildren.map((child, i) => ({
      id: child.id,
      name: child.name,
      image: child.image,
      relation: 'Child',
      children: [], // Children will be processed in next generation
      x: childrenStartX + i * NODE_SPACING_X,
      y: childrenGenY,
      parentId: child.parentId
    }));

    allNodes.push(...childNodes);
    generations.push({ label: 'Children', nodes: childNodes, y: childrenGenY });
  }

  // *** GENERATION 5: Grandchildren ***
  const grandchildrenNodes: TreeNode[] = [];

  grandchildren.forEach(member => {
    grandchildrenNodes.push({
      id: member.id,
      name: member.name,
      image: member.image,
      relation: member.relationToOwner,
      children: member.children,
      member: member
    });
  });

  if (grandchildrenNodes.length > 0) {
    const grandChildrenGenY = START_Y + NODE_SPACING_Y * 4;
    const grandChildrenStartX = -(grandchildrenNodes.length - 1) * NODE_SPACING_X / 2;

    grandchildrenNodes.forEach((node, i) => {
      node.x = grandChildrenStartX + i * NODE_SPACING_X;
      node.y = grandChildrenGenY;
    });

    allNodes.push(...grandchildrenNodes);
    generations.push({ label: 'Grandchildren', nodes: grandchildrenNodes, y: grandChildrenGenY });
  }

  // ==================== CONNECTION BUILDING PHASE ====================

  // Map nodes by ID for O(1) lookups
  const nodeMap = new Map(allNodes.map(n => [n.id, n]));

  // 1. Parent-Child Connections (from relationTypeToOwner)
  data.members.forEach(member => {
    const childNode = nodeMap.get(member.id);
    if (!childNode) return;

    // Find parent based on relation type
    let parentNode: TreeNode | undefined;

    if (member.relationTypeToOwner === RelationshipTypes.Child) {
      parentNode = allNodes.find(n => n.isOwner); // Owner is parent
    } else if (member.relationTypeToOwner === RelationshipTypes.Grandchild) {
      parentNode = allNodes.find(n =>
        n.member?.relationTypeToOwner === RelationshipTypes.Child
      );
    } else if (member.relationTypeToOwner === RelationshipTypes.Nephew ||
      member.relationTypeToOwner === RelationshipTypes.Niece) {
      parentNode = allNodes.find(n =>
        n.member?.relationTypeToOwner === RelationshipTypes.Sibling
      );
    }

    if (parentNode && childNode) {
      connections.push({
        from: parentNode.id,
        to: childNode.id,
        type: 'parent'
      });
    }
  });

  // 2. Spouse Connections
  spouses.forEach(spouse => {
    const ownerNode = allNodes.find(n => n.isOwner);
    const spouseNode = nodeMap.get(spouse.id);
    if (ownerNode && spouseNode) {
      connections.push({
        from: ownerNode.id,
        to: spouseNode.id,
        type: 'spouse'
      });
    }
  });

  // 3. Sibling Connections
  const siblingNodes = allNodes.filter(n =>
    n.member?.relationTypeToOwner === RelationshipTypes.Sibling
  );
  for (let i = 0; i < siblingNodes.length; i++) {
    for (let j = i + 1; j < siblingNodes.length; j++) {
      connections.push({
        from: siblingNodes[i].id,
        to: siblingNodes[j].id,
        type: 'sibling'
      });
    }
  }

  // 4. Node.children array connections (for deeply nested children)
  allNodes.forEach(parentNode => {
    if (parentNode.children && parentNode.children.length > 0) {
      parentNode.children.forEach(child => {
        const childNode = nodeMap.get(child.id);
        if (childNode && childNode.id !== parentNode.id) {
          // Avoid duplicate connections
          const exists = connections.some(c =>
            c.from === parentNode.id && c.to === childNode.id
          );
          if (!exists) {
            connections.push({
              from: parentNode.id,
              to: childNode.id,
              type: 'parent'
            });
          }
        }
      });
    }
  });

  return { nodes: allNodes, connections, generations };
}