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
  const NODE_SPACING_X = 200;
  const NODE_SPACING_Y = 180;
  const START_Y = -200;
  const SIBLING_SPACING = 160;
  const SPOUSE_OFFSET = 120;

  const allNodes: TreeNode[] = [];
  const connections: TreeConnection[] = [];
  const generations: GenerationRow[] = [];

  // Helper: Create node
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

  // *** GENERATION 1: Grandparents (Root of tree) ***
  const grandparents = data.members.filter(m =>
    m.relationTypeToOwner === RelationshipTypes.Grandparent
  );

  let generation1Y = START_Y;
  if (grandparents.length > 0) {
    const startX = -(grandparents.length - 1) * NODE_SPACING_X / 2;
    const nodes = grandparents.map((m, i) =>
      createNode(m, startX + i * NODE_SPACING_X, generation1Y)
    );
    allNodes.push(...nodes);
    generations.push({ label: 'Grandparents', nodes, y: generation1Y });
  }

  // *** GENERATION 2: Parents, In-Laws, Uncles/Aunts ***
  const parents = data.members.filter(m =>
    m.relationTypeToOwner === RelationshipTypes.Parent ||
    m.relationTypeToOwner === RelationshipTypes.ParentInLaw
  );

  const unclesAunts = data.members.filter(m =>
    m.relationTypeToOwner === RelationshipTypes.Uncle ||
    m.relationTypeToOwner === RelationshipTypes.Aunt
  );

  const generation2Members = [...parents, ...unclesAunts];
  const generation2Y = START_Y + NODE_SPACING_Y;

  if (generation2Members.length > 0) {
    // Group parents together, then uncles/aunts
    const parentNodes: TreeNode[] = [];
    const uncleAuntNodes: TreeNode[] = [];

    // Place parents in center
    const parentStartX = -(parents.length - 1) * SIBLING_SPACING / 2;
    parents.forEach((m, i) => {
      const node = createNode(m, parentStartX + i * SIBLING_SPACING, generation2Y);
      parentNodes.push(node);
      allNodes.push(node);
    });

    // Place uncles/aunts to the sides
    const uncleStartX = parentStartX - (unclesAunts.length > 0 ? NODE_SPACING_X * 1.5 : 0);
    unclesAunts.forEach((m, i) => {
      const node = createNode(m, uncleStartX + i * SIBLING_SPACING, generation2Y);
      uncleAuntNodes.push(node);
      allNodes.push(node);
    });

    const allGen2Nodes = [...parentNodes, ...uncleAuntNodes];
    generations.push({ label: 'Parents Generation', nodes: allGen2Nodes, y: generation2Y });
  }

  // *** GENERATION 3: Owner + Siblings + Spouses + Cousins (Main generation) ***
  const siblings = data.members.filter(m =>
    m.relationTypeToOwner === RelationshipTypes.Sibling
  );

  const spouses = data.members.filter(m =>
    m.relationTypeToOwner === RelationshipTypes.Spouse
  );

  const cousins = data.members.filter(m =>
    m.relationTypeToOwner === RelationshipTypes.Cousin
  );

  const generation3Y = START_Y + NODE_SPACING_Y * 2;

  // Build sibling group (including owner)
  const siblingGroup = [...siblings];
  const ownerIndex = Math.floor(siblingGroup.length / 2); // Place owner in middle

  // Calculate positions
  const generation3Nodes: TreeNode[] = [];

  // Position siblings and owner
  const siblingStartX = -(siblingGroup.length) * SIBLING_SPACING / 2;

  siblingGroup.forEach((sibling, i) => {
    const x = siblingStartX + i * SIBLING_SPACING;
    const node = createNode(sibling, x, generation3Y);
    generation3Nodes.push(node);
    allNodes.push(node);
  });

  // Add owner in the middle
  const ownerX = siblingStartX + ownerIndex * SIBLING_SPACING;
  const ownerNode = createNode(
    { ...data.owner, relationToOwner: 'You', relationTypeToOwner: 0, children: [] },
    ownerX,
    generation3Y,
    true
  );
  generation3Nodes.splice(ownerIndex, 0, ownerNode);
  allNodes.push(ownerNode);

  // Position spouses next to owner
  spouses.forEach((spouse, i) => {
    const x = ownerX + SPOUSE_OFFSET * (i + 1);
    const node = createNode(spouse, x, generation3Y);
    generation3Nodes.push(node);
    allNodes.push(node);
  });

  // Position cousins to the far sides
  cousins.forEach((cousin, i) => {
    const x = i % 2 === 0
      ? siblingStartX - NODE_SPACING_X * (Math.floor(i / 2) + 1)
      : siblingStartX + (siblingGroup.length + 1) * SIBLING_SPACING + NODE_SPACING_X * Math.floor(i / 2);
    const node = createNode(cousin, x, generation3Y);
    generation3Nodes.push(node);
    allNodes.push(node);
  });

  generations.push({ label: 'Your Generation', nodes: generation3Nodes, y: generation3Y });

  // *** GENERATION 4: Children & Nephews/Nieces ***
  const childMembers = data.members.filter(m =>
    m.relationTypeToOwner === RelationshipTypes.Child
  );

  const nephewNieces = data.members.filter(m =>
    m.relationTypeToOwner === RelationshipTypes.Nephew ||
    m.relationTypeToOwner === RelationshipTypes.Niece
  );

  const generation4Y = START_Y + NODE_SPACING_Y * 3;

  // Group children under their parents
  const childrenByParent = new Map<string, Array<Child & { parentId: string }>>();

  // Owner's children
  childMembers.forEach(child => {
    const children = childrenByParent.get(data.owner.id) || [];
    children.push({
      id: child.id,
      name: child.name,
      image: child.image,
      isMember: true,
      parentId: data.owner.id
    });
    childrenByParent.set(data.owner.id, children);
  });

  // Siblings' children
  siblings.forEach(sibling => {
    sibling.children.forEach(child => {
      const children = childrenByParent.get(sibling.id) || [];
      children.push({ ...child, parentId: sibling.id });
      childrenByParent.set(sibling.id, children);
    });
  });

  // Position children under their parents
  const childNodes: TreeNode[] = [];
  childrenByParent.forEach((children, parentId) => {
    const parentNode = allNodes.find(n => n.id === parentId);
    if (!parentNode) return;

    const childCount = children.length;
    const childStartX = parentNode.x! - (childCount - 1) * SIBLING_SPACING / 2;

    children.forEach((child, i) => {
      const x = childStartX + i * SIBLING_SPACING;
      const node: TreeNode = {
        id: child.id,
        name: child.name,
        image: child.image,
        relation: 'Child',
        children: [],
        x,
        y: generation4Y,
        parentId: child.parentId
      };
      childNodes.push(node);
      allNodes.push(node);
    });
  });

  if (childNodes.length > 0) {
    generations.push({ label: 'Children', nodes: childNodes, y: generation4Y });
  }

  // *** GENERATION 5: Grandchildren ***
  const grandchildren = data.members.filter(m =>
    m.relationTypeToOwner === RelationshipTypes.Grandchild
  );

  if (grandchildren.length > 0) {
    const generation5Y = START_Y + NODE_SPACING_Y * 4;
    const grandchildStartX = -(grandchildren.length - 1) * SIBLING_SPACING / 2;

    const grandchildNodes = grandchildren.map((m, i) => {
      const node = createNode(m, grandchildStartX + i * SIBLING_SPACING, generation5Y);
      allNodes.push(node);
      return node;
    });

    generations.push({ label: 'Grandchildren', nodes: grandchildNodes, y: generation5Y });
  }

  // ==================== CONNECTIONS ====================
  const nodeMap = new Map(allNodes.map(n => [n.id, n]));

  // 1. Parent-Child connections
  data.members.forEach(member => {
    const childNode = nodeMap.get(member.id);
    if (!childNode) return;

    let parentNode: TreeNode | undefined;

    if (member.relationTypeToOwner === RelationshipTypes.Child) {
      parentNode = allNodes.find(n => n.isOwner);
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

  // 2. Children under parents from childrenByParent map
  childrenByParent.forEach((children, parentId) => {
    children.forEach(child => {
      const exists = connections.some(c => c.from === parentId && c.to === child.id);
      if (!exists) {
        connections.push({
          from: parentId,
          to: child.id,
          type: 'parent'
        });
      }
    });
  });

  // 3. Spouse connections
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

  // 4. Sibling connections (connect adjacent siblings)
  const siblingNodes = allNodes.filter(n =>
    (n.member?.relationTypeToOwner === RelationshipTypes.Sibling || n.isOwner) &&
    n.y === generation3Y
  ).sort((a, b) => a.x! - b.x!);

  for (let i = 0; i < siblingNodes.length - 1; i++) {
    connections.push({
      from: siblingNodes[i].id,
      to: siblingNodes[i + 1].id,
      type: 'sibling'
    });
  }

  return { nodes: allNodes, connections, generations };
}