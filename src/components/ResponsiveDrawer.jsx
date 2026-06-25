import { Drawer, Grid } from 'antd';

export default function ResponsiveDrawer({ title, open, onClose, children, width = 520, footer }) {
  const screens = Grid.useBreakpoint();
  const isDesktop = screens.md;

  return (
    <Drawer
      title={title}
      open={open}
      onClose={onClose}
      width={isDesktop ? width : '100%'}
      height={isDesktop ? undefined : 'auto'}
      placement={isDesktop ? 'right' : 'bottom'}
      className="responsive-drawer"
      extra={null}
      footer={footer}
      styles={{ body: { paddingBottom: 28 } }}
    >
      {children}
    </Drawer>
  );
}
