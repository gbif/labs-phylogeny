import React from 'react';
import { render, cleanup, fireEvent } from 'react-testing-library';
import { BalancedTree } from './BalancedTree';

afterEach(cleanup);

function renderTree(highlighted = {}) {
  const leaf = (key, leafIndex, name) => ({
    key, leafIndex, name, title: name, nodeIndex: leafIndex + 10,
    firstLeafIndex: leafIndex, branch_length: 0.1, taxonKey: 100 + leafIndex,
  });
  const branch = (key, name, taxonKey, children, nodeIndex) => ({
    key, name, title: name, taxonKey, children, nodeIndex,
    branch_length: 0.1, firstLeafIndex: children[0].firstLeafIndex,
  });
  const named = branch('named', 'Example genus', 42, [leaf('a', 0, 'A'), leaf('b', 1, 'B')], 1);
  const unnamed = branch('unnamed', undefined, undefined, [leaf('c', 2, 'C'), leaf('d', 3, 'D')], 2);
  const root = branch('root', undefined, undefined, [named, unnamed], 0);
  const nodeIdMap = { root, named, unnamed };
  const onToggle = jest.fn();
  const result = render(<BalancedTree tree={root} nodeIdMap={nodeIdMap} highlighted={highlighted} onToggle={onToggle} />);
  return { ...result, onToggle };
}

it('distinguishes a matched internal taxon from unnamed branches and ordinary tips', () => {
  const { container, onToggle } = renderTree();
  const markers = container.querySelectorAll('.gb-tree-color.gb-tree-taxon-branch');
  expect(markers).toHaveLength(1);
  expect(markers[0].classList.contains('gb-tree-leaf-color')).toBe(false);
  expect(window.getComputedStyle(markers[0]).backgroundColor).toBe('rgb(119, 119, 119)');
  fireEvent.click(markers[0]);
  expect(onToggle).toHaveBeenCalledWith({ selected: 'named' });
  fireEvent.mouseEnter(markers[0]);
  expect(container.querySelector('.gb-snack-bar').textContent).toBe('Example genus');
});

it('keeps the selected clade colour on a labelled branch', () => {
  const { container } = renderTree({ named: { color: '#112233' } });
  const marker = container.querySelector('.gb-tree-taxon-branch');
  expect(marker).not.toBeNull();
  expect(marker.style.backgroundColor).toBe('rgb(17, 34, 51)');
});

it('keeps the taxon marker when a branch collapses in the compact tree', () => {
  const { container } = renderTree();
  const small = container.querySelector('input[type="radio"][value="3"]');
  container.querySelector('.tree-tree').scrollTo = jest.fn();
  fireEvent.click(small);
  const marker = container.querySelector('.gb-tree-taxon-branch');
  expect(marker).not.toBeNull();
  expect(marker.parentElement.querySelector('.gb-tree-subtree-placeholder')).not.toBeNull();
  expect(window.getComputedStyle(marker).backgroundColor).toBe('rgb(119, 119, 119)');
});
