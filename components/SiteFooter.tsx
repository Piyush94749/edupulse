export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container foot-grid">
        <div>
          <div className="brand foot-brand">
            <img src="/images/logo.svg" alt="" width="34" height="34" />
            <span><b>EDUPULSE</b><small>Your Goals. Your Pace. Your Success.</small></span>
          </div>
          <p className="muted">A free exam preparation hub for Class 11, Class 12, IOE and CEE students.</p>
        </div>
        <div><h4>Explore</h4><ul className="flist"><li>Class 11 (+2)</li><li>Class 12 (+2)</li><li>IOE Entrance</li><li>CEE Entrance</li></ul></div>
        <div><h4>Created by</h4><ul className="flist"><li>Piyush Jha</li><li>Himanshu Yadav</li><li>Rishant Jha</li><li>Dhiraj Mahoto</li></ul></div>
        <div><h4>School</h4><p className="muted">Model Secondary School<br />Janakpurdham, Dhanusha, Nepal</p></div>
      </div>
    </footer>
  );
}
